import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';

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
});
