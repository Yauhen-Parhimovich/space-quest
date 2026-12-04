import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CameraTransition, QualityPreset, RenderErrorCode, RenderMode } from '@modules/renderer';
import {
  createCameraRequest,
  createGalaxyScene,
  createSectorScene,
} from '@modules/renderer/testing';

import { FLIGHT_DURATION_MS } from '../model';
import { createThreeStage } from '../stage';
import { getQualityLimit, setQualityLimit } from './qualityLimit.ts';
import { loadThreeRenderHost } from './threeRenderHost.loader.ts';
import ThreeRenderHost from './ThreeRenderHost.vue';
import type { ThreeStage, ThreeStageOptions } from '../model';
import type { ThreeRenderHostProps } from './ThreeRenderHost.types.ts';

vi.mock('../stage', () => ({ createThreeStage: vi.fn<typeof createThreeStage>() }));

/** Подмена Three.js-сцены: WebGL в happy-dom нет, проверяем связку компонента со сценой. */
function createFakeStage() {
  const calls: { options?: ThreeStageOptions } = {};
  const stage = {
    setScene: vi.fn<ThreeStage['setScene']>(),
    setShip: vi.fn<ThreeStage['setShip']>(),
    focus: vi.fn<ThreeStage['focus']>(async () => true),
    skipFlight: vi.fn<ThreeStage['skipFlight']>(() => true),
    resize: vi.fn<ThreeStage['resize']>(),
    dispose: vi.fn<ThreeStage['dispose']>(),
  };
  vi.mocked(createThreeStage).mockImplementation((options) => {
    calls.options = options;
    return stage;
  });
  return { stage, calls };
}

function mountHost(props: Partial<ThreeRenderHostProps> = {}) {
  return mount(ThreeRenderHost, {
    props: {
      scene: createGalaxyScene(),
      label: 'Galaxy map',
      camera: createCameraRequest(),
      quality: QualityPreset.LOW,
      reducedMotion: false,
      ...props,
    },
    slots: { default: '<p class="hud">HUD</p>' },
    attachTo: document.body,
  });
}

describe('ThreeRenderHost', () => {
  beforeEach(() => {
    vi.mocked(createThreeStage).mockReset();
    setQualityLimit(undefined);
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('reports an unsupported error and keeps accessible buttons without WebGL', () => {
    vi.mocked(createThreeStage).mockImplementation(() => {
      throw new Error('Error creating WebGL context.');
    });
    const wrapper = mountHost();
    expect(wrapper.emitted('error')).toEqual([
      [{ code: RenderErrorCode.UNSUPPORTED, message: 'Error creating WebGL context.' }],
    ]);
    expect(wrapper.emitted('ready')).toBeUndefined();
    expect(wrapper.get('canvas').attributes('aria-hidden')).toBe('true');
    expect(wrapper.get('ul').attributes('aria-label')).toBe('Galaxy map');
    expect(wrapper.findAll('button').map((button) => button.text())).toEqual([
      'Alpha',
      'Beta',
      'Gamma',
      'Delta Station',
    ]);
    expect(wrapper.get('.hud').text()).toBe('HUD');
    wrapper.unmount();
  });

  it('builds the scene, reports ready in 3d and arrives instantly at first', async () => {
    const { stage } = createFakeStage();
    const wrapper = mountHost({ camera: createCameraRequest('beta') });
    await flushPromises();
    expect(stage.setScene).toHaveBeenCalledWith(createGalaxyScene());
    expect(stage.focus).toHaveBeenCalledWith('beta', 0);
    expect(wrapper.emitted('ready')).toEqual([[RenderMode.FULL]]);
    expect(wrapper.emitted('flight-done')).toEqual([
      [{ targetId: 'beta', transition: CameraTransition.CUT }],
    ]);
    wrapper.unmount();
  });

  it('flies to a new target and reports the flight', async () => {
    const { stage } = createFakeStage();
    const wrapper = mountHost();
    await flushPromises();
    await wrapper.setProps({ camera: createCameraRequest('gamma') });
    await flushPromises();
    expect(stage.focus).toHaveBeenLastCalledWith('gamma', FLIGHT_DURATION_MS);
    expect(wrapper.emitted('flight-done')?.at(-1)).toEqual([
      { targetId: 'gamma', transition: CameraTransition.FLIGHT },
    ]);
    wrapper.unmount();
  });

  it('cuts instead of flying with reduced motion', async () => {
    const { stage } = createFakeStage();
    const wrapper = mountHost({ reducedMotion: true });
    await flushPromises();
    await wrapper.setProps({ camera: createCameraRequest('gamma') });
    await flushPromises();
    expect(stage.focus).toHaveBeenLastCalledWith('gamma', 0);
    expect(wrapper.emitted('flight-done')?.at(-1)).toEqual([
      { targetId: 'gamma', transition: CameraTransition.CUT },
    ]);
    wrapper.unmount();
  });

  it('does not report an interrupted flight', async () => {
    const { stage } = createFakeStage();
    const wrapper = mountHost();
    await flushPromises();
    stage.focus.mockResolvedValueOnce(false);
    await wrapper.setProps({ camera: createCameraRequest('gamma') });
    await flushPromises();
    expect(wrapper.emitted('flight-done')).toHaveLength(1);
    wrapper.unmount();
  });

  it('skips the flight on Escape and on a click on the empty scene, not on a node', async () => {
    const { stage } = createFakeStage();
    const wrapper = mountHost();
    await flushPromises();
    await wrapper.find('button').trigger('keydown', { key: 'Escape' });
    expect(stage.skipFlight).toHaveBeenCalledOnce();
    await wrapper.find('ul').trigger('pointerdown');
    expect(stage.skipFlight).toHaveBeenCalledTimes(2);
    await wrapper.find('button').trigger('pointerdown');
    expect(stage.skipFlight).toHaveBeenCalledTimes(2);
    wrapper.unmount();
  });

  it('rebuilds the scene on a scene change', async () => {
    const { stage } = createFakeStage();
    const wrapper = mountHost();
    await flushPromises();
    await wrapper.setProps({ scene: createSectorScene() });
    await flushPromises();
    expect(stage.setScene).toHaveBeenLastCalledWith(createSectorScene());
    expect(wrapper.findAll('button').map((button) => button.text())).toEqual([
      'Mission One',
      'Mission Two',
      'Mission Three',
    ]);
    wrapper.unmount();
  });

  it('passes the ship to the stage on start and on every move without a rebuild', async () => {
    const { stage } = createFakeStage();
    const first = { position: { x: 0.5, y: 0.5, z: 0 }, heading: 0 };
    const wrapper = mountHost({ ship: first });
    await flushPromises();
    expect(stage.setShip).toHaveBeenCalledWith(first);

    const next = { position: { x: 0.6, y: 0.5, z: 0 }, heading: 1 };
    await wrapper.setProps({ ship: next });
    expect(stage.setShip).toHaveBeenLastCalledWith(next);
    expect(stage.setScene).toHaveBeenCalledTimes(1);
    wrapper.unmount();
  });

  it('moves buttons to the projected positions after a frame', async () => {
    const { calls } = createFakeStage();
    const wrapper = mountHost();
    await flushPromises();
    calls.options?.onFrame([{ id: 'beta', x: 30, y: 60 }]);
    const item = wrapper.get('[data-node-id="beta"]').element;
    expect(item instanceof HTMLElement && item.style.getPropertyValue('--three-x')).toBe('30%');
    expect(item instanceof HTMLElement && item.style.getPropertyValue('--three-y')).toBe('60%');
    wrapper.unmount();
  });

  it('selects by click and moves focus with arrows', async () => {
    createFakeStage();
    const wrapper = mountHost({ camera: createCameraRequest('beta') });
    await flushPromises();
    const buttons = wrapper.findAll('button');
    expect(buttons.map((button) => button.attributes('tabindex'))).toEqual(['-1', '0', '-1', '-1']);
    expect(buttons[1]?.attributes('aria-current')).toBe('location');
    await buttons[2]?.trigger('click');
    expect(wrapper.emitted('select')).toEqual([['gamma']]);
    await wrapper.get('ul').trigger('keydown', { key: 'ArrowRight' });
    expect(document.activeElement).toBe(buttons[2]?.element);
    wrapper.unmount();
  });

  it('reports a lost context and recreates the scene on a quality change', async () => {
    const { stage, calls } = createFakeStage();
    const wrapper = mountHost();
    await flushPromises();
    calls.options?.onContextLost();
    expect(wrapper.emitted('error')).toEqual([
      [{ code: RenderErrorCode.CONTEXT_LOST, message: 'WebGL context was not restored' }],
    ]);
    await wrapper.setProps({ quality: QualityPreset.HIGH });
    expect(stage.dispose).toHaveBeenCalledOnce();
    expect(createThreeStage).toHaveBeenCalledTimes(2);
    expect(calls.options?.quality.antialias).toBe(true);
    wrapper.unmount();
    expect(stage.dispose).toHaveBeenCalledTimes(2);
  });

  it('steps the quality down after a slow flight without reporting a new arrival', async () => {
    const { stage, calls } = createFakeStage();
    const wrapper = mountHost({ quality: QualityPreset.HIGH });
    await flushPromises();
    expect(wrapper.emitted('flight-done')).toHaveLength(1);
    calls.options?.onSlowFrames();
    await flushPromises();
    expect(stage.dispose).toHaveBeenCalledOnce();
    expect(calls.options?.quality.maxPixelRatio).toBe(1.5);
    expect(getQualityLimit()).toBe(QualityPreset.MEDIUM);
    expect(wrapper.emitted('flight-done')).toHaveLength(1);
    calls.options?.onSlowFrames();
    calls.options?.onSlowFrames();
    await flushPromises();
    expect(getQualityLimit()).toBe(QualityPreset.LOW);
    expect(createThreeStage).toHaveBeenCalledTimes(3);
    wrapper.unmount();
  });

  it('starts the next scene at the quality limit of the tab', async () => {
    const { calls } = createFakeStage();
    setQualityLimit(QualityPreset.LOW);
    const wrapper = mountHost({ quality: QualityPreset.HIGH });
    await flushPromises();
    expect(calls.options?.quality.antialias).toBe(false);
    wrapper.unmount();
  });

  it('loads lazily as a separate component', async () => {
    await expect(loadThreeRenderHost()).resolves.toBe(ThreeRenderHost);
  });
});
