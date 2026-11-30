import { SectorId } from '@modules/content';
import { RenderPreference } from '@modules/renderer';
import type { ScenePoint } from '@modules/renderer';

/**
 * Положение систем на карте галактики (нормализованные координаты сцены). Раскладка x/y взята
 * из интерактивного макета; ECHO — на краю карты рядом с последней системой маршрута. Глубина z
 * видна только в 3D (2D её не использует): системы разнесены вперёд и назад от плоскости, ECHO
 * дальше всех.
 */
export const GALAXY_POSITIONS: Readonly<Record<SectorId, ScenePoint>> = {
  [SectorId.FORGE]: { x: 0.27, y: 0.34, z: 0.2 },
  [SectorId.HELIX]: { x: 0.67, y: 0.27, z: -0.25 },
  [SectorId.CHRONOS]: { x: 0.8, y: 0.54, z: 0.1 },
  [SectorId.ASTERION]: { x: 0.23, y: 0.73, z: -0.15 },
  [SectorId.NEXUS]: { x: 0.56, y: 0.8, z: 0.25 },
  [SectorId.RELAY]: { x: 0.89, y: 0.79, z: -0.1 },
  [SectorId.ECHO]: { x: 0.98, y: 0.98, z: -0.5 },
};

/** Радиус орбиты (доля сцены), по которой расставляются объекты вокруг тела сектора. */
export const ORBIT_RADIUS = 0.42;

/** Сектор, в котором находится исследовательская станция (IA §3: ASTERION). */
export const STATION_SECTOR_ID: SectorId = SectorId.ASTERION;

/** ID объекта «станция» в сцене сектора; путь к ней — экран станции. */
export const STATION_NODE_ID = 'station';

export const STATION_PATH = '/station';

/**
 * Режим сцен Space: автоматически по устройству — с WebGL 3D (слабое устройство — lite), без
 * него 2D. Ручного выбора пока нет: он появится вместе с переключателем режимов.
 */
export const SPACE_RENDER_PREFERENCE: RenderPreference = RenderPreference.AUTO;
