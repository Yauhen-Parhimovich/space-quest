import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';

import { QualityPreset } from '@modules/renderer';
import { StationBackdrop } from '@modules/renderer-three';

import SceneBackdrop from './SceneBackdrop.vue';

describe('SceneBackdrop', () => {
  it('puts the scene into the fixed layer and starts it at the window top', async () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
      DOMRect.fromRect({ y: 240.4 }),
    );
    const wrapper = mount(SceneBackdrop, { slots: { default: '<div class="scene" />' } });
    await wrapper.vm.$nextTick();

    const layer = wrapper.get<HTMLElement>('.scene-backdrop__layer');
    expect(layer.find('.scene').exists()).toBe(true);
    expect(layer.element.style.getPropertyValue('--scene-top')).toBe('240px');
    wrapper.unmount();
    vi.restoreAllMocks();
  });

  it('measures the window again after a resize', async () => {
    const rect = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue(DOMRect.fromRect({ y: 100 }));
    const wrapper = mount(SceneBackdrop);

    rect.mockReturnValue(DOMRect.fromRect({ y: 320 }));
    window.dispatchEvent(new Event('resize'));
    await wrapper.vm.$nextTick();

    const layer = wrapper.get<HTMLElement>('.scene-backdrop__layer');
    expect(layer.element.style.getPropertyValue('--scene-top')).toBe('320px');
    wrapper.unmount();
    vi.restoreAllMocks();
  });

  it('puts the painted backdrop under the scene and passes its failure on', async () => {
    const wrapper = mount(SceneBackdrop, {
      props: { painted: { backdrop: StationBackdrop.RELAY, quality: QualityPreset.HIGH } },
      slots: { default: '<div class="scene" />' },
    });
    const layer = wrapper.get('.scene-backdrop__layer');
    expect(layer.element.firstElementChild?.classList).toContain('painted-backdrop');
    expect(layer.find('.scene').exists()).toBe(true);

    await layer.get('img').trigger('error');
    expect(wrapper.emitted('painted-failed')).toHaveLength(1);
    wrapper.unmount();
  });
});
