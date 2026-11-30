import { tokens } from '@shared/tokens';
import { QualityPreset, SceneNodeKind } from '@modules/renderer';

import type { ThreePalette, ThreeQuality } from './threeRenderer.types.ts';

/**
 * Параметры 3D-сцены. Бюджеты ориентировочные: уточняются замерами на шаге 6.4
 * (`perf/three-budgets`).
 */

/** Размеры области, в которую отображаются нормализованные координаты сцены [0, 1]. */
export const WORLD_WIDTH = 16;
export const WORLD_HEIGHT = 9;
export const WORLD_DEPTH = 4;

/** Вертикальный угол обзора камеры в градусах. */
export const CAMERA_FOV = 45;

/** Общий план: запас вокруг сцены и наклон камеры (радианы) для ощущения глубины. */
export const OVERVIEW_MARGIN = 1.15;
export const OVERVIEW_TILT = 0.3;

/** Смещение камеры от выбранного объекта при наведении. */
export const FOCUS_OFFSET = { x: 0, y: -1.5, z: 4 } as const;

/** Длительность перелёта камеры; `cut` — мгновенно. */
export const FLIGHT_DURATION_MS = 1200;

/**
 * Дуга перелёта: в середине пути камера отходит назад на эту долю расстояния между точками
 * обзора — общий план на миг открывается и снова сменяется крупным.
 */
export const FLIGHT_ARC_RATIO = 0.35;

/** Экранные положения кнопок прижимаются к краям: объект вне кадра остаётся доступным. */
export const PROJECTED_EDGE_PERCENT = 4;

export const THREE_QUALITY: Readonly<Record<QualityPreset, ThreeQuality>> = {
  [QualityPreset.HIGH]: { antialias: true, maxPixelRatio: 2, starCount: 1500, segments: 32 },
  [QualityPreset.MEDIUM]: { antialias: true, maxPixelRatio: 1.5, starCount: 800, segments: 24 },
  [QualityPreset.LOW]: { antialias: false, maxPixelRatio: 1, starCount: 300, segments: 12 },
};

/** Радиусы объектов по виду; центральное тело сектора/станции крупнее. */
export const NODE_RADIUS: Readonly<Record<SceneNodeKind, number>> = {
  [SceneNodeKind.SECTOR]: 0.45,
  [SceneNodeKind.MISSION]: 0.28,
  [SceneNodeKind.STATION]: 0.4,
};
export const BODY_RADIUS = 1.4;

/** Ореол системы на карте галактики: во сколько раз он больше самой системы и его яркость. */
export const HALO_SCALE = 1.9;
export const HALO_OPACITY = 0.18;

/** Маршрут галактики — сглаженная кривая: точек на каждый отрезок между системами. */
export const ROUTE_SEGMENT_POINTS = 24;

/** Звёзды фона: зерно генератора и объём, в котором они разбросаны (за плоскостью сцены). */
export const THREE_STAR_SEED = 20261130;
export const STAR_FIELD = { width: 60, height: 40, nearZ: -6, farZ: -30 } as const;

export const THREE_PALETTE: Readonly<ThreePalette> = {
  background: tokens.color.bg.deep,
  node: tokens.color.accent.base,
  target: tokens.color.accent.soft,
  route: tokens.color.accent.strong,
  star: tokens.color.text.faint,
  body: tokens.color.surface.raised,
};

/** Сколько разных геометрий/материалов держать в кэше сверх используемых текущей сценой. */
export const RESOURCE_CACHE_LIMIT = 16;

/** Сколько ждать восстановления потерянного WebGL-контекста, прежде чем уйти на 2D. */
export const CONTEXT_RESTORE_TIMEOUT_MS = 3000;
