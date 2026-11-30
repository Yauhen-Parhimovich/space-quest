import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h } from 'vue';

import { QualityPreset, RenderErrorCode, RenderMode } from '@modules/renderer';
import { createCameraRequest, createGalaxyScene } from '@modules/renderer/testing';

import AdaptiveRenderHost from './AdaptiveRenderHost.vue';
import { loadThreeRenderHost } from './threeRenderHost.loader.ts';
import type { AdaptiveRenderHostProps } from './AdaptiveRenderHost.types.ts';

vi.mock('./threeRenderHost.loader.ts', () => ({
  loadThreeRenderHost: vi.fn<typeof loadThreeRenderHost>(),
}));

/** Подмена 3D-реализации: Three.js и WebGL в happy-dom нет, проверяем только переключение. */
const ThreeStub = defineComponent({
  props: ['scene', 'label', 'camera', 'quality', 'reducedMotion'],
  emits: ['select', 'error'],
  setup(_props, { emit, slots }) {
    function handleClick(): void {
      emit('select', 'alpha');
    }
    function handleFail(): void {
      emit('error', { code: RenderErrorCode.CONTEXT_LOST, message: 'lost' });
    }
    return () =>
      h('div', { class: 'three-stub' }, [
        h('button', { class: 'three-stub__select', onClick: handleClick }),
        h('button', { class: 'three-stub__fail', onClick: handleFail }),
        slots['default']?.(),
      ]);
  },
});

function mountHost(props: Partial<AdaptiveRenderHostProps> = {}) {
  return mount(AdaptiveRenderHost, {
    props: {
      mode: RenderMode.FULL,
      scene: createGalaxyScene(),
      label: 'Galaxy map',
      camera: createCameraRequest(),
      quality: QualityPreset.HIGH,
      reducedMotion: false,
      ...props,
    },
    slots: { default: '<p class="hud">HUD</p>' },
  });
}

describe('AdaptiveRenderHost', () => {
  beforeEach(() => {
    vi.mocked(loadThreeRenderHost).mockReset();
    vi.mocked(loadThreeRenderHost).mockResolvedValue(ThreeStub);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders 2D without loading Three.js in the flat mode', async () => {
    const wrapper = mountHost({ mode: RenderMode.FLAT });
    await flushPromises();
    expect(loadThreeRenderHost).not.toHaveBeenCalled();
    expect(wrapper.find('.flat-render-host').exists()).toBe(true);
    expect(wrapper.get('.hud').text()).toBe('HUD');
  });

  it('shows 2D while the 3D chunk loads, then switches to 3D with the same props', async () => {
    const wrapper = mountHost();
    expect(wrapper.find('.flat-render-host').exists()).toBe(true);
    await flushPromises();
    const three = wrapper.findComponent(ThreeStub);
    expect(three.props('label')).toBe('Galaxy map');
    expect(three.props('quality')).toBe(QualityPreset.HIGH);
    expect(wrapper.get('.hud').text()).toBe('HUD');
    await wrapper.get('.three-stub__select').trigger('click');
    expect(wrapper.emitted('select')).toEqual([['alpha']]);
  });

  it('falls back to 2D for good when the 3D host reports an error', async () => {
    const wrapper = mountHost();
    await flushPromises();
    await wrapper.get('.three-stub__fail').trigger('click');
    expect(wrapper.emitted('error')).toEqual([
      [{ code: RenderErrorCode.CONTEXT_LOST, message: 'lost' }],
    ]);
    expect(wrapper.find('.three-stub').exists()).toBe(false);
    expect(wrapper.find('.flat-render-host').exists()).toBe(true);
    await wrapper.setProps({ mode: RenderMode.LITE });
    expect(wrapper.find('.flat-render-host').exists()).toBe(true);
  });

  it('falls back to 2D when the 3D chunk fails to load', async () => {
    vi.mocked(loadThreeRenderHost).mockRejectedValue(new Error('chunk failed'));
    const wrapper = mountHost();
    await flushPromises();
    expect(wrapper.emitted('error')).toEqual([
      [{ code: RenderErrorCode.LOAD_FAILED, message: 'chunk failed' }],
    ]);
    expect(wrapper.find('.flat-render-host').exists()).toBe(true);
  });
});
