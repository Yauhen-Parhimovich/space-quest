import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createNebulaPreviewLabels } from '@modules/shader-nebula/testing';

import { buildNebulaOutput } from '../core';
import { createNebulaRenderer } from '../engine';
import { START_PHASE } from '../model';
import NebulaPreview from './NebulaPreview.vue';
import type { NebulaRenderer } from '../engine';

vi.mock('../engine', () => ({ createNebulaRenderer: vi.fn<() => undefined>() }));

const labels = createNebulaPreviewLabels();
const draw = vi.fn<NebulaRenderer['draw']>();
const dispose = vi.fn<NebulaRenderer['dispose']>();
let frames: FrameRequestCallback[] = [];

function getOutput(speed: number) {
  return buildNebulaOutput({ scale: 2, octaves: 4, hue: 200, speed });
}

/** Выполняет запрошенные кадры и возвращает, сколько их было. */
function runFrames(now: number): number {
  const current = frames;
  frames = [];
  for (const frame of current) {
    frame(now);
  }
  return current.length;
}

function mockReducedMotion(matches: boolean): void {
  vi.stubGlobal('matchMedia', () => ({
    matches,
    addEventListener: vi.fn<() => void>(),
    removeEventListener: vi.fn<() => void>(),
  }));
}

beforeEach(() => {
  frames = [];
  draw.mockReset();
  dispose.mockReset();
  vi.mocked(createNebulaRenderer).mockReturnValue({ draw, dispose });
  vi.stubGlobal('requestAnimationFrame', (frame: FrameRequestCallback) => frames.push(frame));
  vi.stubGlobal('cancelAnimationFrame', vi.fn<() => void>());
  mockReducedMotion(false);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('NebulaPreview', () => {
  it('keeps drawing and moves the phase while the speed is above zero', () => {
    const wrapper = mount(NebulaPreview, { props: { output: getOutput(1), labels } });
    runFrames(0);
    runFrames(50);

    expect(draw).toHaveBeenCalledTimes(2);
    expect(draw.mock.calls[0]?.[0].phase).toBeCloseTo(START_PHASE);
    expect(draw.mock.calls[1]?.[0].phase).toBeCloseTo(START_PHASE + 0.05);
    expect(frames).toHaveLength(1);
    wrapper.unmount();
    expect(dispose).toHaveBeenCalledOnce();
  });

  it('draws a single frame at zero speed and redraws on a change', async () => {
    const wrapper = mount(NebulaPreview, { props: { output: getOutput(0), labels } });
    runFrames(0);
    expect(frames).toHaveLength(0);

    await wrapper.setProps({ output: getOutput(0) });
    runFrames(16);
    expect(draw).toHaveBeenCalledTimes(2);
    expect(frames).toHaveLength(0);
    wrapper.unmount();
  });

  it('stays still under reduced motion and says so', async () => {
    mockReducedMotion(true);
    const wrapper = mount(NebulaPreview, { props: { output: getOutput(2), labels } });
    runFrames(0);
    await wrapper.vm.$nextTick();

    expect(frames).toHaveLength(0);
    expect(wrapper.text()).toContain(labels.reducedMotion);
    wrapper.unmount();
  });

  it('explains a missing webgl instead of an empty canvas', async () => {
    vi.mocked(createNebulaRenderer).mockReset();
    const wrapper = mount(NebulaPreview, { props: { output: getOutput(1), labels } });
    await wrapper.vm.$nextTick();

    expect(wrapper.find('canvas').exists()).toBe(false);
    expect(wrapper.get('[role="status"]').text()).toBe(labels.unsupported);
    expect(wrapper.text()).toContain(`${labels.samples}: 12`);
    wrapper.unmount();
  });

  it('releases the renderer when the context is lost', async () => {
    const wrapper = mount(NebulaPreview, { props: { output: getOutput(1), labels } });
    await wrapper.get('canvas').trigger('webglcontextlost');

    expect(dispose).toHaveBeenCalledOnce();
    expect(wrapper.find('canvas').exists()).toBe(false);
    wrapper.unmount();
  });
});
