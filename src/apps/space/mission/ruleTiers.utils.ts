import {
  PULSE_SPEED,
  THREAD_BULGE,
  TIER_AXIS_X,
  TIER_CONDITIONAL,
  TIER_COUNT,
  TIER_CURRENT,
  TIER_NODES,
  TIER_RULES,
  TIER_RX,
  TIER_RY,
  TIER_SPEED,
  TIER_STEP,
  TIER_TOP,
} from './ruleTiers.constants.ts';
import type { RuleTiersFrame, TierNode, TierRing, TierThread } from './mission.types.ts';

type Point = { x: number; y: number };

/** Округление до десятых: короче путь SVG, стабильные снимки. */
function round(value: number): number {
  return Math.round(value * 10) / 10;
}

/** Поворот кольца: соседние вращаются в разные стороны, нижние чуть быстрее. */
function getRingAngle(ring: number, time: number): number {
  const direction = ring % 2 === 0 ? 1 : -1;
  return direction * TIER_SPEED * (1 + ring * 0.15) * time;
}

/** Точка поля на кольце: эллипс в перспективе, угол растёт по часовой. */
function getNodePoint(ring: number, node: number, time: number): Point & { angle: number } {
  const angle = (node / TIER_NODES) * Math.PI * 2 + getRingAngle(ring, time);
  return {
    x: TIER_AXIS_X + TIER_RX * Math.cos(angle),
    y: TIER_TOP + ring * TIER_STEP + TIER_RY * Math.sin(angle),
    angle,
  };
}

/** Нить правила: кубическая кривая, выгнутая наружу от оси по стороне середины нити. */
function buildThreadPath(start: Point, end: Point): string {
  const side = (start.x + end.x) / 2 >= TIER_AXIS_X ? 1 : -1;
  const bulge = side * THREAD_BULGE;
  const dy = end.y - start.y;
  const c1 = { x: start.x + bulge, y: start.y + dy / 3 };
  const c2 = { x: end.x + bulge, y: start.y + (dy * 2) / 3 };
  return [
    `M${round(start.x)} ${round(start.y)}`,
    `C${round(c1.x)} ${round(c1.y)} ${round(c2.x)} ${round(c2.y)} ${round(end.x)} ${round(end.y)}`,
  ].join(' ');
}

/** Доля в [0, 1): импульсы бегут по кругу. */
function toFraction(value: number): number {
  return value - Math.floor(value);
}

/**
 * Кадр ядра «Ярусы правил» в момент `time` (с): кольца-шаги формы, поля на них и нити
 * доменных правил между полями разных шагов с бегущими импульсами.
 */
export function buildRuleTiers(time: number): RuleTiersFrame {
  const rings: TierRing[] = Array.from({ length: TIER_COUNT }, (_, ring) => ({
    id: `ring-${ring}`,
    cy: TIER_TOP + ring * TIER_STEP,
    current: ring === TIER_CURRENT,
    conditional: ring === TIER_CONDITIONAL,
  }));
  const nodes: TierNode[] = rings.flatMap((ring, ringIndex) =>
    Array.from({ length: TIER_NODES }, (_, node) => {
      const point = getNodePoint(ringIndex, node, time);
      return {
        id: `${ring.id}-${node}`,
        x: round(point.x),
        y: round(point.y),
        r: ring.current ? 4 : 3,
        front: Math.sin(point.angle) >= 0,
      };
    }),
  );
  const threads: TierThread[] = TIER_RULES.map(([fromRing, fromNode, toRing, toNode], index) => {
    const low = Math.min(fromRing, toRing);
    const high = Math.max(fromRing, toRing);
    return {
      id: `rule-${index}`,
      path: buildThreadPath(
        getNodePoint(fromRing, fromNode, time),
        getNodePoint(toRing, toNode, time),
      ),
      pulse: round(toFraction(time * PULSE_SPEED + index / TIER_RULES.length) * 100) / 100,
      bypass: low < TIER_CONDITIONAL && high > TIER_CONDITIONAL,
    };
  });
  return { rings, nodes, threads };
}
