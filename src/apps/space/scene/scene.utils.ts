import * as v from 'valibot';

import {
  CameraTransition,
  detectCapabilities,
  getQualityPreset,
  RenderPreference,
  resolveRenderMode,
  SceneKind,
  SceneNodeKind,
  SceneView,
} from '@modules/renderer';
import type { Sector } from '@modules/content';
import type {
  CameraRequest,
  RenderCapabilities,
  RenderMode,
  SceneDescriptor,
} from '@modules/renderer';

import { DEFAULT_RENDER_PREFERENCE, GALAXY_POSITIONS, SECTOR_SHAPES } from './scene.constants.ts';
import type { RenderSettings } from './scene.types.ts';

/**
 * Режимы, которые упали в этой вкладке. Хранятся в памяти: следующий экран сразу берёт режим
 * ниже по цепочке, а перезагрузка страницы даёт 3D ещё одну попытку.
 */
const failedRenderModes = new Set<RenderMode>();

export function getSectorPath(sectorId: string): string {
  return `/sector/${sectorId}`;
}

/**
 * Карта галактики: системы в порядке контента, положение — по раскладке макета; у особых систем
 * свой вид (`SECTOR_SHAPES`).
 */
export function buildGalaxyScene(sectors: readonly Sector[]): SceneDescriptor {
  return {
    kind: SceneKind.GALAXY,
    nodes: sectors.map((sector) => {
      const shape = SECTOR_SHAPES[sector.id];
      return {
        id: sector.id,
        kind: SceneNodeKind.SECTOR,
        label: sector.name,
        position: GALAXY_POSITIONS[sector.id],
        ...(shape === undefined ? {} : { shape }),
      };
    }),
  };
}

/** Свободный полёт: та же карта галактики, камера строго сверху (GDD §7). */
export function buildFlightScene(sectors: readonly Sector[]): SceneDescriptor {
  return { ...buildGalaxyScene(sectors), view: SceneView.TOP };
}

/** Камера: без цели — общий план; выбор объекта — перелёт к нему (2D заменит его на `cut`). */
export function buildCameraRequest(targetId?: string): CameraRequest {
  return targetId === undefined
    ? { transition: CameraTransition.FLIGHT }
    : { targetId, transition: CameraTransition.FLIGHT };
}

/** Режим упал на экране (`error` render host): дальше в этой вкладке он не выбирается. */
export function recordRenderFailure(mode: RenderMode): void {
  failedRenderModes.add(mode);
}

export function resetRenderFailures(): void {
  failedRenderModes.clear();
}

/** Сохранённый выбор режима: неизвестное или испорченное значение — автоматика. */
export function parseRenderPreference(raw: string | null): RenderPreference {
  const result = v.safeParse(v.enum(RenderPreference), raw);
  return result.success ? result.output : DEFAULT_RENDER_PREFERENCE;
}

/**
 * Настройки отрисовки: режим по выбору посетителя (по умолчанию — автоматика), возможностям устройства и упавшим режимам,
 * качество под режим, reduced motion от устройства. Сбой на текущем экране переводит сцену на
 * 2D в `AdaptiveRenderHost`; следующие экраны учитывают его через `recordRenderFailure`.
 */
export function getRenderSettings(
  preference: RenderPreference = DEFAULT_RENDER_PREFERENCE,
  capabilities: RenderCapabilities = detectCapabilities(),
): RenderSettings {
  const mode = resolveRenderMode({
    preference,
    capabilities,
    failedModes: [...failedRenderModes],
  });
  return {
    mode,
    quality: getQualityPreset(mode, capabilities),
    reducedMotion: capabilities.reducedMotion,
  };
}

/**
 * Roving tabindex по меткам сцены (9.D3): куда перейти фокусу по клавише из позиции `current`
 * среди `count` меток. ←/↑ — предыдущая, →/↓ — следующая (по кругу), Home/End — крайние; порядок —
 * порядок DOM. Другая клавиша или пустой список — `undefined`.
 */
export function getRovingIndex(key: string, current: number, count: number): number | undefined {
  if (count === 0) {
    return undefined;
  }
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return (current + 1) % count;
    case 'ArrowLeft':
    case 'ArrowUp':
      return (current - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return undefined;
  }
}
