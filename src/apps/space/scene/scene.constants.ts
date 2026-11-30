import { SectorId } from '@modules/content';
import { RenderPreference } from '@modules/renderer';
import type { ScenePoint } from '@modules/renderer';

/**
 * Положение систем на карте галактики (нормализованные координаты сцены). Раскладка взята из
 * интерактивного макета; ECHO — на краю карты рядом с последней системой маршрута.
 */
export const GALAXY_POSITIONS: Readonly<Record<SectorId, ScenePoint>> = {
  [SectorId.FORGE]: { x: 0.27, y: 0.34, z: 0 },
  [SectorId.HELIX]: { x: 0.67, y: 0.27, z: 0 },
  [SectorId.CHRONOS]: { x: 0.8, y: 0.54, z: 0 },
  [SectorId.ASTERION]: { x: 0.23, y: 0.73, z: 0 },
  [SectorId.NEXUS]: { x: 0.56, y: 0.8, z: 0 },
  [SectorId.RELAY]: { x: 0.89, y: 0.79, z: 0 },
  [SectorId.ECHO]: { x: 0.98, y: 0.98, z: 0 },
};

/** Радиус орбиты (доля сцены), по которой расставляются объекты вокруг тела сектора. */
export const ORBIT_RADIUS = 0.42;

/** Сектор, в котором находится исследовательская станция (IA §3: ASTERION). */
export const STATION_SECTOR_ID: SectorId = SectorId.ASTERION;

/** ID объекта «станция» в сцене сектора; путь к ней — экран станции. */
export const STATION_NODE_ID = 'station';

export const STATION_PATH = '/station';

/**
 * Режим сцен Space. Пока 2D: 3D-сцена ещё без визуала карты (шаг 6.2) — там значение станет
 * `AUTO`, и устройство с WebGL получит 3D с откатом на 2D при сбое.
 */
export const SPACE_RENDER_PREFERENCE: RenderPreference = RenderPreference.FLAT;
