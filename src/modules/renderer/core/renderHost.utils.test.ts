import { describe, expect, it } from 'vitest';

import { CameraTransition, RenderErrorCode, RenderMode } from '../model';
import { getCameraTransition, toRenderError } from './renderHost.utils.ts';
import type { CameraRequest } from '../model';

const flight: CameraRequest = { targetId: 'forge', transition: CameraTransition.FLIGHT };

describe('getCameraTransition', () => {
  it('keeps the requested flight in webgl modes', () => {
    expect(getCameraTransition(flight, RenderMode.FULL, false)).toBe(CameraTransition.FLIGHT);
    expect(getCameraTransition(flight, RenderMode.LITE, false)).toBe(CameraTransition.FLIGHT);
  });

  it('cuts under reduced motion', () => {
    expect(getCameraTransition(flight, RenderMode.FULL, true)).toBe(CameraTransition.CUT);
  });

  it('cuts in 2d', () => {
    expect(getCameraTransition(flight, RenderMode.FLAT, false)).toBe(CameraTransition.CUT);
  });
});

describe('toRenderError', () => {
  it('keeps the message of an error', () => {
    expect(toRenderError(new Error('lost'), RenderErrorCode.CONTEXT_LOST)).toEqual({
      code: RenderErrorCode.CONTEXT_LOST,
      message: 'lost',
    });
  });

  it('accepts strings and unknown values', () => {
    expect(toRenderError('boom')).toEqual({ code: RenderErrorCode.UNKNOWN, message: 'boom' });
    expect(toRenderError(42).message).toBe('Unknown render error');
  });
});
