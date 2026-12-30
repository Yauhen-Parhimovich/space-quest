import * as v from 'valibot';

import { LiveMode } from '@modules/live-backdrop';
import {
  detectCapabilities,
  getQualityPreset,
  RenderMode,
  RenderPreference,
  resolveRenderMode,
  SceneKind,
  SceneNodeKind,
  SceneView,
} from '@modules/renderer';
import type { Sector } from '@modules/content';
import type { RenderCapabilities, SceneDescriptor } from '@modules/renderer';

import { DEFAULT_RENDER_PREFERENCE, GALAXY_POSITIONS, SECTOR_SHAPES } from './scene.constants.ts';
import type { RenderSettings } from './scene.types.ts';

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

/** Сохранённый выбор режима: неизвестное или испорченное значение — автоматика. */
export function parseRenderPreference(raw: string | null): RenderPreference {
  const result = v.safeParse(v.enum(RenderPreference), raw);
  return result.success ? result.output : DEFAULT_RENDER_PREFERENCE;
}

/** Киношные перелёты включены, пока посетитель явно их не выключил: чужие данные — «вкл». */
export function parseCinematicPreference(raw: string | null): boolean {
  return raw !== 'false';
}

/**
 * Киношный ролик показывается, если настройка «Киношные перелёты» включена и сцена живая: в 2D и
 * при reduced motion переход сразу (D-161).
 */
export function checkCinematicShown(enabled: boolean, settings: RenderSettings): boolean {
  return enabled && settings.mode !== RenderMode.FLAT && !settings.reducedMotion;
}

/**
 * Настройки отрисовки: режим по выбору посетителя (по умолчанию — автоматика) и возможностям
 * устройства, качество под режим, reduced motion от устройства.
 */
export function getRenderSettings(
  preference: RenderPreference = DEFAULT_RENDER_PREFERENCE,
  capabilities: RenderCapabilities = detectCapabilities(),
): RenderSettings {
  const mode = resolveRenderMode({
    preference,
    capabilities,
    failedModes: [],
  });
  return {
    mode,
    quality: getQualityPreset(mode, capabilities),
    reducedMotion: capabilities.reducedMotion,
  };
}

/**
 * Режим живого фона (9.R16) по настройкам графики: 2D и reduced motion — статика, Lite — детали
 * без параллакса, 3D — «Полный». Нет WebGL — решает сам холст: не создался — статика.
 */
export function getLiveMode(settings: RenderSettings): LiveMode {
  if (settings.reducedMotion || settings.mode === RenderMode.FLAT) {
    return LiveMode.OFF;
  }
  return settings.mode === RenderMode.LITE ? LiveMode.LITE : LiveMode.FULL;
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
