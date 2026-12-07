import { CoreStyle, CoreTag, CoreTone } from '../mission.enums.ts';
import type { MissionLayer } from '../mission.enums.ts';
import type { CoreShape } from '../mission.types.ts';

/** Точка поля ядра 300×400. */
export type CorePoint = { x: number; y: number };

/** Тон, оформление, слой подсветки и прозрачность (0–1) фигуры. */
export type CoreLook = {
  tone?: CoreTone;
  styles?: readonly CoreStyle[];
  lit?: MissionLayer | undefined;
  opacity?: number;
};

/** Округление до десятых: короче атрибуты SVG, стабильные снимки. */
export function round(value: number): number {
  return Math.round(value * 10) / 10;
}

/** Доля в [0, 1): циклы анимации идут по кругу. */
export function toFraction(value: number): number {
  return value - Math.floor(value);
}

/** Линейная интерполяция от `from` к `to` по доле `amount`. */
export function mix(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

/** Фигура с тоном по умолчанию «структура», без оформления. */
export function buildShape(
  id: string,
  tag: CoreTag,
  attrs: Record<string, number | string>,
  look: CoreLook = {},
): CoreShape {
  const shape: CoreShape = {
    id,
    tag,
    attrs: look.opacity === undefined ? attrs : { ...attrs, opacity: round(look.opacity) },
    tone: look.tone ?? CoreTone.STRUCTURE,
    styles: look.styles ?? [],
  };
  return look.lit === undefined ? shape : { ...shape, lit: look.lit };
}

export function buildCircle(id: string, at: CorePoint, r: number, look?: CoreLook): CoreShape {
  return buildShape(id, CoreTag.CIRCLE, { cx: round(at.x), cy: round(at.y), r: round(r) }, look);
}

export function buildEllipse(
  id: string,
  at: CorePoint,
  radius: CorePoint,
  look?: CoreLook,
): CoreShape {
  return buildShape(
    id,
    CoreTag.ELLIPSE,
    { cx: round(at.x), cy: round(at.y), rx: round(radius.x), ry: round(radius.y) },
    look,
  );
}

/** Прямоугольник по центру `at` размером `size`, со скруглением 3. */
export function buildRect(id: string, at: CorePoint, size: CorePoint, look?: CoreLook): CoreShape {
  return buildShape(
    id,
    CoreTag.RECT,
    {
      x: round(at.x - size.x / 2),
      y: round(at.y - size.y / 2),
      width: round(size.x),
      height: round(size.y),
      rx: 3,
    },
    look,
  );
}

export function buildLine(id: string, from: CorePoint, to: CorePoint, look?: CoreLook): CoreShape {
  return buildShape(
    id,
    CoreTag.LINE,
    { x1: round(from.x), y1: round(from.y), x2: round(to.x), y2: round(to.y) },
    look,
  );
}

/** Ломаная через точки; `closed` — многоугольник. */
export function buildPolyline(
  id: string,
  points: readonly CorePoint[],
  look?: CoreLook,
  closed = false,
): CoreShape {
  const list = points.map((point) => `${round(point.x)},${round(point.y)}`).join(' ');
  if (closed) {
    return buildShape(id, CoreTag.POLYGON, { points: list }, look);
  }
  return buildShape(id, CoreTag.PATH, { d: toPathData(points) }, look);
}

/** Путь SVG через точки отрезками. */
export function toPathData(points: readonly CorePoint[]): string {
  return points
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${round(point.x)} ${round(point.y)}`)
    .join(' ');
}

/**
 * Импульс — короткий светлый штрих, бегущий по пути: `pathLength="1"`, смещение — доля длины
 * пути `pulse` в [0, 1).
 */
export function buildPulse(id: string, d: string, pulse: number, look: CoreLook = {}): CoreShape {
  return buildShape(
    id,
    CoreTag.PATH,
    { d, pathLength: 1, 'stroke-dashoffset': -round(toFraction(pulse) * 100) / 100 },
    { tone: CoreTone.LIGHT, ...look, styles: [...(look.styles ?? []), CoreStyle.PULSE] },
  );
}

/** Точка на гладкой кривой Катмулла — Рома через опорные точки, `amount` в [0, 1]. */
export function getSplinePoint(points: readonly CorePoint[], amount: number): CorePoint {
  const segments = points.length - 1;
  const scaled = Math.min(Math.max(amount, 0), 1) * segments;
  const index = Math.min(Math.floor(scaled), segments - 1);
  const local = scaled - index;
  const p0 = points[Math.max(index - 1, 0)];
  const p1 = points[index];
  const p2 = points[index + 1];
  const p3 = points[Math.min(index + 2, segments)];
  if (!p0 || !p1 || !p2 || !p3) {
    return { x: 0, y: 0 };
  }
  function blend(a: number, b: number, c: number, d: number): number {
    const t2 = local * local;
    const t3 = t2 * local;
    return (
      0.5 *
      (2 * b + (-a + c) * local + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
    );
  }
  return { x: blend(p0.x, p1.x, p2.x, p3.x), y: blend(p0.y, p1.y, p2.y, p3.y) };
}

/** Гладкая кривая через опорные точки, разбитая на `steps` отрезков. */
export function sampleSpline(points: readonly CorePoint[], steps: number): CorePoint[] {
  return Array.from({ length: steps + 1 }, (_, step) => getSplinePoint(points, step / steps));
}
