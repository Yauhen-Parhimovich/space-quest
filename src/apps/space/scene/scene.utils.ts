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
import type { ContentBundle, Sector, SectorId } from '@modules/content';
import type {
  CameraRequest,
  RenderCapabilities,
  RenderMode,
  SceneDescriptor,
  SceneNode,
  ScenePoint,
  SceneStationLights,
} from '@modules/renderer';

import {
  DEFAULT_RENDER_PREFERENCE,
  GALAXY_POSITIONS,
  MISSION_SHAPES,
  ORBIT_RADIUS,
  SECTOR_BODIES,
  SECTOR_SHAPES,
  STATION_NODE_ID,
  STATION_PATH,
  STATION_SECTOR_ID,
} from './scene.constants.ts';
import type { RenderSettings, SectorObject, StationTexts } from './scene.types.ts';

/**
 * Режимы, которые упали в этой вкладке. Хранятся в памяти: следующий экран сразу берёт режим
 * ниже по цепочке, а перезагрузка страницы даёт 3D ещё одну попытку.
 */
const failedRenderModes = new Set<RenderMode>();

/** Точка на орбите вокруг центра сцены: первый объект сверху, дальше по часовой стрелке. */
export function getOrbitPoint(
  index: number,
  count: number,
  radius: number = ORBIT_RADIUS,
): ScenePoint {
  const angle = -Math.PI / 2 + (2 * Math.PI * index) / Math.max(count, 1);
  return { x: 0.5 + radius * Math.cos(angle), y: 0.5 + radius * Math.sin(angle), z: 0 };
}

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

/** Объекты сектора: миссии его кейсов и, для ASTERION, исследовательская станция. */
export function getSectorObjects(
  content: ContentBundle,
  sectorId: string,
  station: StationTexts,
): SectorObject[] {
  const missions = content.caseStudies
    .filter((item) => item.explore.sectorId === sectorId)
    .map((item) => ({
      id: item.id,
      kind: SceneNodeKind.MISSION,
      label: item.label,
      title: item.title,
      summary: item.summary,
      path: `/mission/${item.id}`,
    }));
  if (sectorId !== STATION_SECTOR_ID) {
    return missions;
  }
  const stationObject: SectorObject = {
    id: STATION_NODE_ID,
    kind: SceneNodeKind.STATION,
    label: station.title,
    title: station.title,
    summary: station.lead,
    path: STATION_PATH,
  };
  return [stationObject, ...missions];
}

/** Миссия на орбите — малое тело по очереди `MISSION_SHAPES` с зерном по номеру; станция — нет. */
function getMissionLook(kind: SceneNodeKind, index: number): Pick<SceneNode, 'shape' | 'seed'> {
  const shape = MISSION_SHAPES[index % MISSION_SHAPES.length];
  return kind === SceneNodeKind.MISSION && shape !== undefined ? { shape, seed: index } : {};
}

/**
 * Обзор сектора: тело в цветах сектора в центре, объекты на орбите. Сектор станции рисуется как
 * станция, с огнями наград (`lights`); у других секторов огней нет.
 */
export function buildSectorScene(
  sectorId: SectorId,
  objects: readonly SectorObject[],
  lights?: SceneStationLights,
): SceneDescriptor {
  const isStation = sectorId === STATION_SECTOR_ID;
  return {
    kind: isStation ? SceneKind.STATION : SceneKind.SECTOR,
    ...(isStation && lights !== undefined ? { lights } : {}),
    focusId: sectorId,
    body: SECTOR_BODIES[sectorId],
    nodes: objects.map((item, index) => ({
      id: item.id,
      kind: item.kind,
      label: item.label,
      position: getOrbitPoint(index, objects.length),
      ...getMissionLook(item.kind, index),
    })),
  };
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
