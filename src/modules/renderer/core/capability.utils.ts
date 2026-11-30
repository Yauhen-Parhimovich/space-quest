import type { CapabilityEnvironment, RenderCapabilities } from '../model';

const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

/**
 * Проба нужна только чтобы узнать, есть ли WebGL: контекст сразу освобождается, иначе каждый
 * экран оставлял бы живой контекст до сборки мусора и браузер упёрся бы в их лимит.
 */
function releaseProbe(context: RenderingContext | null): RenderingContext | null {
  if (context !== null && 'getExtension' in context) {
    context.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return context;
}

function getBrowserEnvironment(): CapabilityEnvironment {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {};
  }
  return {
    matchMedia: (query) => window.matchMedia(query),
    navigator: window.navigator,
    createCanvas: () => {
      const canvas = document.createElement('canvas');
      return { getContext: (contextId) => releaseProbe(canvas.getContext(contextId)) };
    },
  };
}

/** Пробует создать WebGL-контекст; любая ошибка (запрет в настройках, драйвер) — нет WebGL. */
function checkWebgl(environment: CapabilityEnvironment): boolean {
  try {
    const canvas = environment.createCanvas?.();
    if (canvas === undefined) {
      return false;
    }
    const context = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    return context !== null && context !== undefined;
  } catch {
    return false;
  }
}

function checkReducedMotion(environment: CapabilityEnvironment): boolean {
  try {
    return environment.matchMedia?.(reducedMotionQuery).matches ?? false;
  } catch {
    return false;
  }
}

function toPositiveNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : undefined;
}

/**
 * Определяет возможности устройства. Без окружения (SSR, тесты) — консервативный ответ:
 * WebGL нет, значит будет 2D. Значения, которые браузер не сообщает, остаются пустыми.
 */
export function detectCapabilities(
  environment: CapabilityEnvironment = getBrowserEnvironment(),
): RenderCapabilities {
  const capabilities: RenderCapabilities = {
    webgl: checkWebgl(environment),
    reducedMotion: checkReducedMotion(environment),
    saveData: environment.navigator?.connection?.saveData === true,
  };
  const deviceMemoryGb = toPositiveNumber(environment.navigator?.deviceMemory);
  const cpuCores = toPositiveNumber(environment.navigator?.hardwareConcurrency);
  if (deviceMemoryGb !== undefined) {
    capabilities.deviceMemoryGb = deviceMemoryGb;
  }
  if (cpuCores !== undefined) {
    capabilities.cpuCores = cpuCores;
  }
  return capabilities;
}
