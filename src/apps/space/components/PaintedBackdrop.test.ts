import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { QualityPreset } from '@modules/renderer';
import { StationBackdrop } from '@modules/renderer-three';

import PaintedBackdrop from './PaintedBackdrop.vue';

/** Область фона 1672×941 — масштаб 1 для станций без обрезки. */
function mockArea(width: number, height: number): void {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    DOMRect.fromRect({ width, height }),
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('PaintedBackdrop', () => {
  it('loads the full picture and places it over the whole area', async () => {
    mockArea(1672, 941);
    const wrapper = mount(PaintedBackdrop, {
      props: { backdrop: StationBackdrop.FORGE, quality: QualityPreset.HIGH },
    });
    await wrapper.vm.$nextTick();

    const image = wrapper.get<HTMLImageElement>('.painted-backdrop__image');
    expect(image.attributes('src')).toMatch(/media\/station-forge-1672\.webp$/);
    expect(image.element.style.width).toBe('1672px');
    expect(wrapper.classes()).not.toContain('painted-backdrop--loaded');

    await image.trigger('load');
    expect(wrapper.classes()).toContain('painted-backdrop--loaded');
  });

  it('takes the light picture on low quality', () => {
    mockArea(390, 844);
    const wrapper = mount(PaintedBackdrop, {
      props: { backdrop: StationBackdrop.ECHO, quality: QualityPreset.LOW },
    });
    expect(wrapper.get('img').attributes('src')).toMatch(/station-echo-960\.webp$/);
  });

  it('places anchors by frame points and hides those outside the area', async () => {
    mockArea(1672, 941);
    const wrapper = mount(PaintedBackdrop, {
      props: {
        backdrop: StationBackdrop.FORGE,
        quality: QualityPreset.HIGH,
        anchors: [
          { id: 'G-01', point: { u: 0.5, v: 0.5 } },
          { id: 'edge', point: { u: 0.001, v: 0.5 } },
        ],
      },
      slots: { anchor: '<template #anchor="{ anchor }"><b>{{ anchor.id }}</b></template>' },
    });
    await wrapper.vm.$nextTick();

    const anchors = wrapper.findAll<HTMLElement>('.painted-backdrop__anchor');
    expect(anchors).toHaveLength(1);
    expect(anchors[0]?.text()).toBe('G-01');
    expect(anchors[0]?.element.style.left).toBe('836px');
    expect(anchors[0]?.element.style.top).toBe('470.5px');
  });

  it('hides anchors when blurred', async () => {
    mockArea(1672, 941);
    const wrapper = mount(PaintedBackdrop, {
      props: {
        backdrop: StationBackdrop.FORGE,
        quality: QualityPreset.HIGH,
        blurred: true,
        anchors: [{ id: 'G-01', point: { u: 0.5, v: 0.5 } }],
      },
    });
    await wrapper.vm.$nextTick();
    expect(wrapper.classes()).toContain('painted-backdrop--blurred');
    expect(wrapper.find('.painted-backdrop__anchors').exists()).toBe(false);
  });

  it('reports a failed load and an unknown backdrop', async () => {
    mockArea(800, 600);
    const wrapper = mount(PaintedBackdrop, {
      props: { backdrop: StationBackdrop.HELIX, quality: QualityPreset.MEDIUM },
    });
    await wrapper.get('img').trigger('error');
    expect(wrapper.emitted('failed')).toHaveLength(1);
    expect(wrapper.find('img').exists()).toBe(false);

    const unknown = mount(PaintedBackdrop, {
      props: { backdrop: 'missing', quality: QualityPreset.MEDIUM },
    });
    expect(unknown.emitted('failed')).toHaveLength(1);
  });
});
