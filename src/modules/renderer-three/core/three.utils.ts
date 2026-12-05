import { CameraTransition, createRandom, SceneView } from '@modules/renderer';
import type { QualityPreset, SceneDescriptor, SceneNode, ScenePoint } from '@modules/renderer';

import {
  CAMERA_FOV,
  FLIGHT_ARC_RATIO,
  FLIGHT_DURATION_MS,
  FOCUS_OFFSET,
  ORBIT_SEGMENTS,
  OVERVIEW_MARGIN,
  PROJECTED_EDGE_PERCENT,
  STAR_BRIGHTNESS_POWER,
  STAR_FIELD,
  STAR_LAYERS,
  STAR_MIN_BRIGHTNESS,
  THREE_QUALITY,
  THREE_STAR_SEED,
  VIEW_TILT,
  WORLD_DEPTH,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../model';
import type { CameraPose, StarField, ThreeQuality, WorldPoint } from '../model';

function clampUnit(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function getThreeQuality(preset: QualityPreset): ThreeQuality {
  return THREE_QUALITY[preset];
}

/** Нормализованная точка сцены → мир: центр в нуле, ось y вверх (на экране — вниз). */
export function toWorldPoint(point: ScenePoint): WorldPoint {
  return {
    x: (clampUnit(point.x) - 0.5) * WORLD_WIDTH,
    y: (0.5 - clampUnit(point.y)) * WORLD_HEIGHT,
    z: point.z * WORLD_DEPTH,
  };
}

/** Дистанция общего плана, при которой вся сцена с запасом помещается в кадр данной пропорции. */
export function getOverviewDistance(aspect: number, fov: number = CAMERA_FOV): number {
  const halfTan = Math.tan((fov * Math.PI) / 360);
  const safeAspect = aspect > 0 ? aspect : 1;
  const byHeight = WORLD_HEIGHT / 2 / halfTan;
  const byWidth = WORLD_WIDTH / 2 / (halfTan * safeAspect);
  return Math.max(byHeight, byWidth) * OVERVIEW_MARGIN;
}

/**
 * Без цели или с неизвестной целью — общий план с наклоном ракурса сцены (`top` — без наклона);
 * иначе камера рядом с объектом.
 */
export function getCameraPose(
  scene: SceneDescriptor,
  targetId: string | undefined,
  aspect: number,
): CameraPose {
  const node = scene.nodes.find((item) => item.id === targetId);
  if (node === undefined) {
    const distance = getOverviewDistance(aspect);
    const tilt = VIEW_TILT[scene.view ?? SceneView.OVERVIEW];
    return {
      position: {
        x: 0,
        y: -distance * Math.sin(tilt),
        z: distance * Math.cos(tilt),
      },
      target: { x: 0, y: 0, z: 0 },
    };
  }
  const target = toWorldPoint(node.position);
  return {
    position: {
      x: target.x + FOCUS_OFFSET.x,
      y: target.y + FOCUS_OFFSET.y,
      z: target.z + FOCUS_OFFSET.z,
    },
    target,
  };
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function lerpPoint(from: WorldPoint, to: WorldPoint, t: number): WorldPoint {
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t,
    z: from.z + (to.z - from.z) * t,
  };
}

function getDistance(from: WorldPoint, to: WorldPoint): number {
  return Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
}

/** Высота дуги перелёта: чем дальше друг от друга точки обзора, тем дальше камера отходит. */
export function getFlightArc(from: CameraPose, to: CameraPose): number {
  return getDistance(from.target, to.target) * FLIGHT_ARC_RATIO;
}

/**
 * Промежуточная поза перелёта; `progress` в [0, 1], движение с плавным разгоном и торможением.
 * `arc` — насколько камера отходит назад (по оси z) в середине пути; на концах дуги нет.
 */
export function interpolatePose(
  from: CameraPose,
  to: CameraPose,
  progress: number,
  arc: number = 0,
): CameraPose {
  const t = easeInOutCubic(clampUnit(progress));
  const position = lerpPoint(from.position, to.position, t);
  return {
    position: { ...position, z: position.z + arc * Math.sin(Math.PI * t) },
    target: lerpPoint(from.target, to.target, t),
  };
}

export function getFlightDuration(transition: CameraTransition): number {
  return transition === CameraTransition.FLIGHT ? FLIGHT_DURATION_MS : 0;
}

/** Экранная координата NDC [-1, 1] → проценты холста, прижатые к краям. */
export function toProjectedPercent(ndc: number, invert: boolean): number {
  const percent = ((invert ? 1 - ndc : ndc + 1) / 2) * 100;
  return Math.min(100 - PROJECTED_EDGE_PERCENT, Math.max(PROJECTED_EDGE_PERCENT, percent));
}

/**
 * Звёзды фона по слоям глубины (`STAR_LAYERS`): чем ближе слой, тем крупнее и ярче его звёзды и
 * тем сильнее они смещаются при движении камеры (параллакс). Одинаковое зерно — одинаковое небо.
 */
export function buildStarField(count: number, seed: number = THREE_STAR_SEED): StarField {
  const random = createRandom(seed);
  const field: StarField = { positions: [], sizes: [], brightness: [] };
  for (const layer of STAR_LAYERS) {
    const layerCount = Math.round(count * layer.share);
    for (let index = 0; index < layerCount; index += 1) {
      field.positions.push(
        (random() - 0.5) * STAR_FIELD.width,
        (random() - 0.5) * STAR_FIELD.height,
        layer.nearZ + random() * (layer.farZ - layer.nearZ),
      );
      const glow = random() ** STAR_BRIGHTNESS_POWER;
      field.sizes.push(layer.size * (0.6 + 0.8 * glow));
      field.brightness.push(
        layer.brightness * (STAR_MIN_BRIGHTNESS + (1 - STAR_MIN_BRIGHTNESS) * glow),
      );
    }
  }
  return field;
}

/** Радиус орбиты объектов сектора в нормализованных координатах: среднее удаление от центра. */
export function getOrbitRadius(nodes: readonly SceneNode[]): number {
  if (nodes.length === 0) {
    return 0;
  }
  const total = nodes.reduce(
    (sum, node) => sum + Math.hypot(node.position.x - 0.5, node.position.y - 0.5),
    0,
  );
  return total / nodes.length;
}

/** Точки замкнутой орбиты в мире: окружность сцены становится эллипсом по пропорции мира. */
export function buildOrbitPoints(radius: number, count: number = ORBIT_SEGMENTS): WorldPoint[] {
  return Array.from({ length: count }, (_, index) => {
    const angle = (2 * Math.PI * index) / count;
    return toWorldPoint({
      x: 0.5 + radius * Math.cos(angle),
      y: 0.5 + radius * Math.sin(angle),
      z: 0,
    });
  });
}
