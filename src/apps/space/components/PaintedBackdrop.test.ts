import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { LiveMode } from '@modules/live-backdrop';
import { QualityPreset } from '@modules/renderer';
import { RoomBackdrop, StationBackdrop, VistaBackdrop } from '@modules/space-assets';
import type * as SpaceAssets from '@modules/space-assets';
import type { SpaceAsset } from '@modules/space-assets';

import PaintedBackdrop from './PaintedBackdrop.vue';

/*
 * Слои есть у всех фонов комнат (9.R16d3, G-04 и H-04 — 9.R15c): H-03 без слоёв — как новая
 * комната до разметки, чтобы проверить статичный фон.
 */
vi.mock('@modules/space-assets', async (importOriginal) => {
  const original = await importOriginal<typeof SpaceAssets>();
  return {
    ...original,
    SPACE_ASSETS: original.SPACE_ASSETS.map((asset) =>
      asset.id === original.RoomBackdrop.CASE_H03 ? dropLiveMask(asset) : asset,
    ),
  };
});

/** Ассет без маски живого фона. */
function dropLiveMask({ liveMask: _liveMask, ...asset }: SpaceAsset): SpaceAsset {
  return asset;
}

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

  it('takes the light picture on low quality in a landscape window', () => {
    mockArea(1280, 720);
    const wrapper = mount(PaintedBackdrop, {
      props: { backdrop: StationBackdrop.ECHO, quality: QualityPreset.LOW },
    });
    expect(wrapper.get('img').attributes('src')).toMatch(/station-echo-960\.webp$/);
  });

  // На портретном экране лёгкий набор растягивался в 4–5 раз (живая проверка 30.12).
  it('keeps the full picture on low quality on a portrait screen', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(orientation: portrait)',
    }));
    mockArea(390, 844);
    const wrapper = mount(PaintedBackdrop, {
      props: { backdrop: StationBackdrop.ECHO, quality: QualityPreset.LOW },
    });
    expect(wrapper.get('img').attributes('src')).toMatch(/station-echo-1672\.webp$/);
    vi.unstubAllGlobals();
  });

  it('keeps the full live frame still and the picture when webgl is missing', async () => {
    mockArea(1672, 941);
    const wrapper = mount(PaintedBackdrop, {
      props: { backdrop: StationBackdrop.FORGE, quality: QualityPreset.HIGH, live: LiveMode.FULL },
    });
    await flushPromises();
    await vi.dynamicImportSettled();
    await flushPromises();

    // Кадр без запаса: сцена не сдвигается; холст без WebGL снят, картинка на месте.
    const image = wrapper.get<HTMLImageElement>('.painted-backdrop__image');
    expect(image.element.style.width).toBe('1672px');
    expect(wrapper.find('canvas').exists()).toBe(false);
  });

  it.each([
    { backdrop: VistaBackdrop.PLANET, blurred: true },
    { backdrop: StationBackdrop.FORGE, blurred: true },
  ])('brings $backdrop to life with details only under the blur', async (props) => {
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    mockArea(1672, 941);
    const wrapper = mount(PaintedBackdrop, {
      props: { ...props, quality: QualityPreset.HIGH, live: LiveMode.FULL },
    });
    await flushPromises();
    await vi.dynamicImportSettled();
    await flushPromises();

    // Под расфокусом холст всё равно запрошен — Lite.
    expect(getContext).toHaveBeenCalledWith('webgl', expect.anything());
    expect(wrapper.find('img').exists()).toBe(true);
  });

  it('keeps a backdrop without a live scene static', async () => {
    mockArea(1672, 941);
    const wrapper = mount(PaintedBackdrop, {
      props: {
        backdrop: RoomBackdrop.CASE_H03,
        quality: QualityPreset.HIGH,
        live: LiveMode.FULL,
      },
    });
    await flushPromises();

    expect(wrapper.get<HTMLImageElement>('img').element.style.width).toBe('1672px');
    expect(wrapper.find('canvas').exists()).toBe(false);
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

  it('holds its own landscape focus instead of the selected anchor', async () => {
    mockArea(1000, 941);
    const props = {
      backdrop: StationBackdrop.FORGE,
      quality: QualityPreset.HIGH,
      anchors: [{ id: 'G-01', point: { u: 0.5, v: 0.5 } }],
      focus: { u: 0.1, v: 0.5 },
    };
    const slots = { anchor: '<template #anchor="{ anchor }"><b>{{ anchor.id }}</b></template>' };
    const selected = mount(PaintedBackdrop, { props, slots });
    const centered = mount(PaintedBackdrop, {
      props: { ...props, landscapeFocus: { u: 0.5, v: 0.5 } },
      slots,
    });
    await selected.vm.$nextTick();
    await centered.vm.$nextTick();

    // Фокус на левой метке прижимает кадр к левому краю; свой фокус держит центр картинки.
    expect(selected.get<HTMLElement>('.painted-backdrop__anchor').element.style.left).toBe('836px');
    expect(centered.get<HTMLElement>('.painted-backdrop__anchor').element.style.left).toBe('500px');
  });

  it('names the anchors as a list and projects frame points for the overlay', async () => {
    mockArea(1672, 941);
    const wrapper = mount(PaintedBackdrop, {
      props: {
        backdrop: StationBackdrop.FORGE,
        quality: QualityPreset.HIGH,
        anchorsLabel: 'Карта',
        anchors: [{ id: 'G-01', point: { u: 0.5, v: 0.5 } }],
      },
      slots: {
        overlay: `<template #overlay="{ project }"><i>{{ project({ u: 0.25, v: 0.5 })?.x }}</i></template>`,
      },
    });
    await wrapper.vm.$nextTick();

    const list = wrapper.get('.painted-backdrop__anchors');
    expect(list.attributes('role')).toBe('list');
    expect(list.attributes('aria-label')).toBe('Карта');
    expect(wrapper.get('.painted-backdrop__anchor').attributes('role')).toBe('listitem');
    expect(wrapper.get('.painted-backdrop__overlay').text()).toBe('418');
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

  it('tints the area and shows the loading plate only after a delay', async () => {
    vi.useFakeTimers();
    mockArea(1672, 941);
    const wrapper = mount(PaintedBackdrop, {
      props: {
        backdrop: StationBackdrop.FORGE,
        quality: QualityPreset.HIGH,
        loadingLabel: 'Загрузка сцены',
      },
    });
    expect(
      wrapper
        .get<HTMLElement>('.painted-backdrop')
        .element.style.getPropertyValue('--backdrop-tone'),
    ).toMatch(/^#/);
    expect(wrapper.classes()).toContain('painted-backdrop--loading');
    expect(wrapper.find('.painted-backdrop__loading').exists()).toBe(false);

    await vi.advanceTimersByTimeAsync(300);
    expect(wrapper.get('[role="status"]').text()).toBe('Загрузка сцены');

    await wrapper.get('img').trigger('load');
    expect(wrapper.find('.painted-backdrop__loading').exists()).toBe(false);
    expect(wrapper.classes()).not.toContain('painted-backdrop--loading');
    vi.useRealTimers();
  });

  it('falls back to a silhouette on error and loads again on retry', async () => {
    mockArea(1672, 941);
    const wrapper = mount(PaintedBackdrop, {
      props: { backdrop: StationBackdrop.FORGE, quality: QualityPreset.HIGH },
    });
    await wrapper.get('img').trigger('error');
    expect(wrapper.find('.painted-backdrop__silhouette').exists()).toBe(true);

    wrapper.vm.retry();
    await wrapper.vm.$nextTick();
    expect(wrapper.find('.painted-backdrop__silhouette').exists()).toBe(false);
    expect(wrapper.find('img').exists()).toBe(true);
  });

  it('keeps the blurred fallback plain', async () => {
    mockArea(1672, 941);
    const wrapper = mount(PaintedBackdrop, {
      props: { backdrop: StationBackdrop.FORGE, quality: QualityPreset.HIGH, blurred: true },
    });
    await wrapper.get('img').trigger('error');
    expect(wrapper.find('.painted-backdrop__silhouette').exists()).toBe(false);
  });

  it('darkens the right edge on bright backdrops only', () => {
    mockArea(1672, 941);
    const relay = mount(PaintedBackdrop, {
      props: { backdrop: StationBackdrop.RELAY, quality: QualityPreset.HIGH },
    });
    const forge = mount(PaintedBackdrop, {
      props: { backdrop: StationBackdrop.FORGE, quality: QualityPreset.HIGH },
    });
    expect(relay.classes()).toContain('painted-backdrop--bright');
    expect(forge.classes()).not.toContain('painted-backdrop--bright');
  });

  it('keeps one tab stop on the labels and moves between them with the arrows', async () => {
    mockArea(1672, 941);
    const wrapper = mount(PaintedBackdrop, {
      attachTo: document.body,
      props: {
        backdrop: StationBackdrop.FORGE,
        quality: QualityPreset.HIGH,
        anchors: [
          { id: 'a', point: { u: 0.3, v: 0.5 } },
          { id: 'b', point: { u: 0.5, v: 0.5 } },
          { id: 'c', point: { u: 0.7, v: 0.5 } },
        ],
      },
      slots: {
        anchor: `<template #anchor="{ anchor }">
          <button type="button" :aria-pressed="anchor.id === 'b'">{{ anchor.id }}</button>
        </template>`,
      },
    });
    await wrapper.vm.$nextTick();

    const buttons = wrapper.findAll<HTMLButtonElement>('button');
    expect(buttons.map((button) => button.element.tabIndex)).toEqual([-1, 0, -1]);

    buttons[1]?.element.focus();
    await buttons[1]?.trigger('keydown', { key: 'ArrowRight' });
    expect(document.activeElement?.textContent).toBe('c');
    expect(buttons.map((button) => button.element.tabIndex)).toEqual([-1, -1, 0]);

    await buttons[2]?.trigger('keydown', { key: 'ArrowRight' });
    expect(document.activeElement?.textContent).toBe('a');

    await buttons[0]?.trigger('keydown', { key: 'End' });
    expect(document.activeElement?.textContent).toBe('c');
    wrapper.unmount();
  });
});
