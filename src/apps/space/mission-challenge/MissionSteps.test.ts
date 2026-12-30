import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { VueWrapper } from '@vue/test-utils';

import { createContentBundle } from '@modules/content/testing';

import { spaceContextKey } from '../composables';
import { SPACE_TEXTS_RU } from '../model';
import MissionSteps from './MissionSteps.vue';

const rowHeight = 50;
const steps = ['b', 'c', 'a'].map((text) => ({
  id: text,
  text,
  position: 'abc'.indexOf(text),
}));

let wrapper: VueWrapper;

function mountSteps(): void {
  wrapper = mount(MissionSteps, {
    props: { steps },
    attachTo: document.body,
    global: {
      provide: { [spaceContextKey]: { content: createContentBundle(), texts: SPACE_TEXTS_RU } },
    },
  });
}

function getHandle(id: string) {
  return wrapper.get(`[data-step-id="${id}"]`);
}

/** Порядок, который отправляет кнопка проверки. */
async function getOrder(): Promise<string> {
  await wrapper.get('.mission-steps > button').trigger('click');
  const calls = wrapper.emitted<[typeof steps]>('check') ?? [];
  return (calls.at(-1)?.[0] ?? []).map((step) => step.text).join('');
}

function getStatus(): string {
  return wrapper.get('[role="status"]').text();
}

afterEach(() => {
  wrapper.unmount();
  vi.restoreAllMocks();
});

describe('MissionSteps', () => {
  it('moves a picked step with arrows, stops at the edge and keeps the focus', async () => {
    mountSteps();
    await getHandle('a').trigger('click');
    expect(getStatus()).toBe('Взято: a — позиция 3 из 3');
    expect(getHandle('a').attributes('aria-pressed')).toBe('true');

    await getHandle('a').trigger('keydown', { key: 'ArrowUp' });
    expect(getStatus()).toBe('Взято: a — позиция 2 из 3');
    await getHandle('a').trigger('keydown', { key: 'ArrowUp' });
    await getHandle('a').trigger('keydown', { key: 'ArrowUp' });
    expect(getStatus()).toBe('Взято: a — позиция 1 из 3');
    await vi.waitFor(() => {
      expect(document.activeElement).toBe(getHandle('a').element);
    });

    await getHandle('a').trigger('click');
    expect(getStatus()).toBe('Поставлено: a — позиция 1 из 3');
    expect(await getOrder()).toBe('abc');
  });

  it('returns the step on Escape and keeps the key from the screen', async () => {
    mountSteps();
    await getHandle('b').trigger('click');
    await getHandle('b').trigger('keydown', { key: 'ArrowDown' });

    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    getHandle('b').element.dispatchEvent(escape);
    await wrapper.vm.$nextTick();
    expect(escape.defaultPrevented).toBe(true);
    expect(getStatus()).toBe('Отменено: b — позиция 1 из 3');
    expect(await getOrder()).toBe('bca');
  });

  it('leaves the keys alone while no step is picked', () => {
    mountSteps();
    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    getHandle('b').element.dispatchEvent(escape);
    expect(escape.defaultPrevented).toBe(false);
  });

  it('moves a picked step to the place of the next pressed handle', async () => {
    mountSteps();
    await getHandle('a').trigger('click');
    await getHandle('b').trigger('click');
    expect(await getOrder()).toBe('abc');
  });

  it('drags a step by its handle and ignores the click that follows', async () => {
    mountSteps();
    const list = wrapper.get('ol');
    Object.assign(list.element, { setPointerCapture: vi.fn<() => void>() });
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function getRect(
      this: HTMLElement,
    ) {
      const index = steps.findIndex((step) => step.id === this.dataset['stepId']);
      return new DOMRect(0, index * rowHeight, rowHeight, rowHeight);
    });

    const press = { button: 0, buttons: 1, isPrimary: true, pointerId: 1 };
    await getHandle('a').trigger('pointerdown', { ...press, clientY: 125 });
    await list.trigger('pointermove', { ...press, clientY: 123 });
    expect(wrapper.find('.mission-steps__item--active').exists()).toBe(false);

    await list.trigger('pointermove', { ...press, clientY: 10 });
    expect(wrapper.get('.mission-steps__item--active').text()).toContain('1');
    await list.trigger('pointerup');
    await getHandle('a').trigger('click');

    expect(getHandle('a').attributes('aria-pressed')).toBe('false');
    expect(await getOrder()).toBe('abc');
  });
});
