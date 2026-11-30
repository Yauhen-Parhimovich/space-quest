import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { watchContextLoss } from './contextGuard.ts';

function setup() {
  const canvas = new EventTarget();
  const options = {
    timeoutMs: 1000,
    onLost: vi.fn<() => void>(),
    onRestored: vi.fn<() => void>(),
    onGiveUp: vi.fn<() => void>(),
  };
  const stop = watchContextLoss(canvas, options);
  return { canvas, options, stop };
}

function loseContext(canvas: EventTarget): Event {
  const event = new Event('webglcontextlost', { cancelable: true });
  canvas.dispatchEvent(event);
  return event;
}

describe('watchContextLoss', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('asks the browser to restore the context and waits for it', () => {
    const { canvas, options } = setup();
    const event = loseContext(canvas);
    expect(event.defaultPrevented).toBe(true);
    expect(options.onLost).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(500);
    canvas.dispatchEvent(new Event('webglcontextrestored'));
    expect(options.onRestored).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1000);
    expect(options.onGiveUp).not.toHaveBeenCalled();
  });

  it('gives up when the context does not come back in time', () => {
    const { canvas, options } = setup();
    loseContext(canvas);
    loseContext(canvas);
    vi.advanceTimersByTime(1000);
    expect(options.onLost).toHaveBeenCalledTimes(1);
    expect(options.onGiveUp).toHaveBeenCalledTimes(1);
    canvas.dispatchEvent(new Event('webglcontextrestored'));
    expect(options.onRestored).not.toHaveBeenCalled();
  });

  it('stops listening and cancels the timer when stopped', () => {
    const { canvas, options, stop } = setup();
    loseContext(canvas);
    stop();
    vi.advanceTimersByTime(1000);
    loseContext(canvas);
    expect(options.onGiveUp).not.toHaveBeenCalled();
    expect(options.onLost).toHaveBeenCalledTimes(1);
  });
});
