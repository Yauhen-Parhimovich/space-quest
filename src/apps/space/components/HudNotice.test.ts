import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createContentBundle } from '@modules/content/testing';

import { spaceContextKey } from '../composables';
import { SPACE_TEXTS } from '../model';
import { SceneNotice, useSceneNoticeStore } from '../scene';
import HudNotice from './HudNotice.vue';

const global = {
  provide: {
    [spaceContextKey]: {
      locale: 'ru',
      content: createContentBundle(),
      texts: SPACE_TEXTS.ru,
      professionalUrl: '/',
    },
  },
};

describe('HudNotice', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps an empty status region until there is a notice', async () => {
    const notices = useSceneNoticeStore();
    const wrapper = mount(HudNotice, { global });
    expect(wrapper.get('[role="status"]').text()).toBe('');

    notices.show(SceneNotice.BACKDROP_FAILED);
    await wrapper.vm.$nextTick();
    expect(wrapper.text()).toContain('Фон сцены не загрузился');
    wrapper.unmount();
  });

  it('offers a retry only for a failed backdrop', async () => {
    const notices = useSceneNoticeStore();
    const wrapper = mount(HudNotice, { global });

    notices.show(SceneNotice.WEBGL_UNAVAILABLE);
    await wrapper.vm.$nextTick();
    expect(wrapper.find('.hud-notice__retry').exists()).toBe(false);

    notices.show(SceneNotice.BACKDROP_FAILED);
    await wrapper.vm.$nextTick();
    await wrapper.get('.hud-notice__retry').trigger('click');
    expect(notices.retryRequest).toBe(1);
    expect(notices.notice).toBeUndefined();
    wrapper.unmount();
  });

  it('closes on Escape and by itself after 8 seconds', async () => {
    const notices = useSceneNoticeStore();
    const wrapper = mount(HudNotice, { global });

    notices.show(SceneNotice.WEBGL_UNAVAILABLE);
    await wrapper.vm.$nextTick();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(notices.notice).toBeUndefined();

    notices.show(SceneNotice.WEBGL_UNAVAILABLE);
    await wrapper.vm.$nextTick();
    await vi.advanceTimersByTimeAsync(8000);
    expect(notices.notice).toBeUndefined();
    wrapper.unmount();
  });
});
