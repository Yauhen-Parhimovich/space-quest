import { FLAT_MAP_PADDING_PERCENT, FLAT_STAR_COUNT, FLAT_STAR_SEED } from '../model';
import type {
  FlatPoint,
  FlatSegment,
  FlatStar,
  QualityPreset,
  SceneNode,
  ScenePoint,
} from '../model';

/** Нормализованная координата [0, 1] → проценты карты с отступом от краёв; выход за диапазон обрезается. */
export function toMapPercent(value: number): number {
  const clamped = Math.min(1, Math.max(0, value));
  const span = 100 - FLAT_MAP_PADDING_PERCENT * 2;
  return FLAT_MAP_PADDING_PERCENT + clamped * span;
}

export function toFlatPoint(position: ScenePoint): FlatPoint {
  return { x: toMapPercent(position.x), y: toMapPercent(position.y) };
}

/** Детерминированный генератор (LCG): одинаковое зерно — одинаковое небо. */
export function createRandom(seed: number): () => number {
  let state = seed % 2147483647;
  if (state <= 0) {
    state += 2147483646;
  }
  return function next(): number {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

export function buildStarfield(quality: QualityPreset, seed: number = FLAT_STAR_SEED): FlatStar[] {
  const random = createRandom(seed);
  return Array.from({ length: FLAT_STAR_COUNT[quality] }, (_, id) => ({
    id,
    x: random() * 100,
    y: random() * 100,
    r: 0.15 + random() * 0.25,
  }));
}

/** Маршрут галактики: соседние по порядку объекты соединены отрезками. */
export function buildRouteSegments(nodes: readonly SceneNode[]): FlatSegment[] {
  return nodes.slice(1).flatMap((node, index) => {
    const previous = nodes[index];
    return previous
      ? [
          {
            id: `${previous.id}-${node.id}`,
            from: toFlatPoint(previous.position),
            to: toFlatPoint(node.position),
          },
        ]
      : [];
  });
}

/**
 * Навигация стрелками по объектам сцены (roving tabindex): вправо/вниз — следующий, влево/вверх —
 * предыдущий, по кругу; Home/End — края. Другая клавиша или пустая сцена — `undefined`.
 */
export function getNextNodeIndex(key: string, current: number, count: number): number | undefined {
  if (count === 0) {
    return undefined;
  }
  const last = count - 1;
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return current >= last ? 0 : current + 1;
    case 'ArrowLeft':
    case 'ArrowUp':
      return current <= 0 ? last : current - 1;
    case 'Home':
      return 0;
    case 'End':
      return last;
    default:
      return undefined;
  }
}
