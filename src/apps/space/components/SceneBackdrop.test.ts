import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it } from 'vitest';

import { createContentBundle } from '@modules/content/testing';
import { QualityPreset } from '@modules/renderer';
import { StationBackdrop } from '@modules/space-assets';

import { spaceContextKey } from '../composables';
import { SPACE_TEXTS_RU } from '../model';
import { SceneNotice, useSceneNoticeStore } from '../scene';
import SceneBackdrop from './SceneBackdrop.vue';

const global = {
  provide: {
    [spaceContextKey]: {
      locale: 'ru',
      content: createContentBundle(),
      texts: SPACE_TEXTS_RU,
      professionalUrl: '/',
    },
  },
};

const painted = { backdrop: StationBackdrop.RELAY, quality: QualityPreset.HIGH };

describe('SceneBackdrop', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('puts the scene into the fixed layer', () => {
    const wrapper = mount(SceneBackdrop, { global, slots: { default: '<div class="scene" />' } });

    const layer = wrapper.get('.scene-backdrop__layer');
    expect(layer.find('.scene').exists()).toBe(true);
    wrapper.unmount();
  });

  it('puts the painted backdrop under the scene and passes its failure on', async () => {
    const wrapper = mount(SceneBackdrop, {
      global,
      props: { painted },
      slots: { default: '<div class="scene" />' },
    });
    const layer = wrapper.get('.scene-backdrop__layer');
    expect(layer.element.firstElementChild?.classList).toContain('painted-backdrop');
    expect(layer.find('.scene').exists()).toBe(true);

    await layer.get('img').trigger('error');
    expect(wrapper.emitted('painted-failed')).toHaveLength(1);
    wrapper.unmount();
  });

  it('reports a failed backdrop once, retries once and stays quiet after that', async () => {
    const notices = useSceneNoticeStore();
    const wrapper = mount(SceneBackdrop, { global, props: { painted } });

    await wrapper.get('img').trigger('error');
    expect(notices.notice).toBe(SceneNotice.BACKDROP_FAILED);
    expect(wrapper.find('img').exists()).toBe(false);

    notices.requestRetry();
    await wrapper.vm.$nextTick();
    expect(wrapper.find('img').exists()).toBe(true);

    await wrapper.get('img').trigger('error');
    expect(notices.notice).toBeUndefined();
    expect(wrapper.emitted('painted-failed')).toHaveLength(2);
    wrapper.unmount();
  });

  it('drops its notice when the screen closes', async () => {
    const notices = useSceneNoticeStore();
    const wrapper = mount(SceneBackdrop, { global, props: { painted } });
    await wrapper.get('img').trigger('error');

    wrapper.unmount();
    expect(notices.notice).toBeUndefined();
  });
});
