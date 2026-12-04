import { SOFTWARE_RENDERER_PATTERN } from '../model';
import type { CapabilityEnvironment, RenderCapabilities, WebglProbe } from '../model';

const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

/** Имя рендерера: настоящее через `WEBGL_debug_renderer_info`, иначе — то, что отдаёт браузер. */
function getRendererName(context: WebGLRenderingContext | WebGL2RenderingContext): string {
  const info = context.getExtension('WEBGL_debug_renderer_info');
  const name: unknown = context.getParameter(
    info === null ? context.RENDERER : info.UNMASKED_RENDERER_WEBGL,
  );
  return typeof name === 'string' ? name : '';
}

/**
 * Проба нужна только чтобы узнать, есть ли WebGL и чем он рисует: имя рендерера читается до
 * освобождения контекста, а контекст отдаётся сразу, иначе каждый экран оставлял бы живой
 * контекст до сборки мусора и браузер упёрся бы в их лимит.
 */
function probeCanvas(canvas: HTMLCanvasElement, contextId: string): WebglProbe | null {
  const context = canvas.getContext(contextId);
  if (
    !(context instanceof WebGLRenderingContext) &&
    !(typeof WebGL2RenderingContext !== 'undefined' && context instanceof WebGL2RenderingContext)
  ) {
    return null;
  }
  const probe = { renderer: getRendererName(context) };
  context.getExtension('WEBGL_lose_context')?.loseContext();
  return probe;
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
      return { getContext: (contextId) => probeCanvas(canvas, contextId) };
    },
  };
}

/**
 * Пробует создать WebGL-контекст; любая ошибка (запрет в настройках, драйвер) — нет WebGL.
 * Программный рендерер (SwiftShader, llvmpipe…) узнаём по имени: `failIfMajorPerformanceCaveat`
 * Chrome не учитывает, когда SwiftShader включён явно (так в CI и на машинах без драйвера).
 */
function checkWebgl(
  environment: CapabilityEnvironment,
): Pick<RenderCapabilities, 'webgl' | 'softwareRendering'> {
  try {
    const canvas = environment.createCanvas?.();
    const probe = canvas?.getContext('webgl2') ?? canvas?.getContext('webgl');
    if (probe === null || probe === undefined) {
      return { webgl: false, softwareRendering: false };
    }
    return { webgl: true, softwareRendering: SOFTWARE_RENDERER_PATTERN.test(probe.renderer ?? '') };
  } catch {
    return { webgl: false, softwareRendering: false };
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
    ...checkWebgl(environment),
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
