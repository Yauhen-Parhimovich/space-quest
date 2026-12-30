import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import ExpertiseMap from './ExpertiseMap.vue';

const areas = [
  { id: 'architecture', label: 'Architecture' },
  { id: 'graphics', label: 'Graphics' },
  { id: 'languages', label: 'Languages' },
] as const;

function mountMap(active: string) {
  return mount(ExpertiseMap, {
    props: { areas, label: 'Areas', center: 'DQ', modelValue: active },
    attachTo: document.body,
  });
}

function getRadios(wrapper: ReturnType<typeof mountMap>) {
  return wrapper.findAll('[role="radio"]');
}

describe('ExpertiseMap', () => {
  it('renders a radio group with the active node as the only tab stop', () => {
    const wrapper = mountMap('graphics');
    expect(wrapper.get('[role="radiogroup"]').attributes('aria-label')).toBe('Areas');
    const radios = getRadios(wrapper);
    expect(radios.map((radio) => radio.attributes('aria-checked'))).toEqual([
      'false',
      'true',
      'false',
    ]);
    expect(radios.map((radio) => radio.attributes('tabindex'))).toEqual(['-1', '0', '-1']);
    expect(radios[1]?.classes()).toContain('expertise-map__node--active');
    wrapper.unmount();
  });

  it('alternates nodes between the outer and inner rings around the circle', () => {
    const wrapper = mountMap('architecture');
    const styles = getRadios(wrapper).map((radio) => radio.attributes('style'));
    expect(styles[0]).toContain('--angle: -90deg');
    expect(styles[0]).toContain('--radius: 43%');
    expect(styles[1]).toContain('--angle: 30deg');
    expect(styles[1]).toContain('--radius: 26%');
    wrapper.unmount();
  });

  it('selects a node on click', async () => {
    const wrapper = mountMap('architecture');
    await getRadios(wrapper)[2]?.trigger('click');
    expect(wrapper.emitted('update:modelValue')).toEqual([['languages']]);
    wrapper.unmount();
  });

  it.each([
    ['ArrowRight', 'graphics', 'languages'],
    ['ArrowDown', 'languages', 'architecture'],
    ['ArrowLeft', 'architecture', 'languages'],
    ['ArrowUp', 'graphics', 'architecture'],
    ['Home', 'languages', 'architecture'],
    ['End', 'architecture', 'languages'],
  ])('moves selection and focus with %s from %s to %s', async (key, from, to) => {
    const wrapper = mountMap(from);
    await wrapper.get('[role="radiogroup"]').trigger('keydown', { key });
    expect(wrapper.emitted('update:modelValue')).toEqual([[to]]);
    const target = getRadios(wrapper).find(
      (radio) => radio.text() === areas.find(({ id }) => id === to)?.label,
    );
    expect(document.activeElement).toBe(target?.element);
    wrapper.unmount();
  });

  it('ignores other keys', async () => {
    const wrapper = mountMap('graphics');
    await wrapper.get('[role="radiogroup"]').trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    wrapper.unmount();
  });
});
