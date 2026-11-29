import { CameraTransition, RenderErrorCode, RenderMode } from '../model';
import type { CameraRequest, RenderError } from '../model';

/** Анимированный перелёт только в WebGL-режимах и без reduced motion; иначе мгновенная смена. */
export function getCameraTransition(
  request: CameraRequest,
  mode: RenderMode,
  reducedMotion: boolean,
): CameraTransition {
  if (reducedMotion || mode === RenderMode.FLAT) {
    return CameraTransition.CUT;
  }
  return request.transition;
}

/** Приводит пойманное исключение к `RenderError`, чтобы реализации сообщали ошибки одинаково. */
export function toRenderError(
  cause: unknown,
  code: RenderErrorCode = RenderErrorCode.UNKNOWN,
): RenderError {
  if (cause instanceof Error) {
    return { code, message: cause.message };
  }
  return { code, message: typeof cause === 'string' ? cause : 'Unknown render error' };
}
