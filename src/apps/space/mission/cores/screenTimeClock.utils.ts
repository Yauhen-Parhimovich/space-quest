import { CoreStyle, CoreTag, CoreTone, MissionLayer } from '../mission.enums.ts';
import {
  buildCircle,
  buildLine,
  buildRect,
  buildShape,
  mix,
  round,
  toFraction,
} from './coreShape.utils.ts';
import type { CoreShape } from '../mission.types.ts';
import type { CorePoint } from './coreShape.utils.ts';

/** Колбы часов: верх, горлышко, низ, полуширина. */
const glass = { top: 45, neck: 212, bottom: 372, half: 62 };

/** Экраны в верхней колбе: 3 ряда по 3; убывают по мере наполнения нижней колбы. */
const screens = { columns: 3, rows: 3, size: { x: 14, y: 18 }, gap: 6, top: 66 };

/** Полный цикл наполнения нижней колбы, с; статичный кадр — на этой доле. */
const cycle = 24;
const offset = 0.45;

/** Частицы в горлышке: число и скорость падения, долей пути в секунду. */
const grains = 6;
const fallSpeed = 0.6;

/** Дуга лимита слева: центр, радиус, углы от и до, рад. */
const limit = { at: { x: 172, y: 210 }, r: 108, from: (Math.PI * 5) / 6, to: (Math.PI * 7) / 6 };

/** Наполнение нижней колбы в [0, 1). */
export function getFill(time: number): number {
  return toFraction(time / cycle + offset);
}

/** Видимые экраны: сколько ещё осталось в верхней колбе. */
export function getScreensLeft(fill: number): number {
  return Math.ceil((1 - fill) * screens.columns * screens.rows);
}

function getLimitPoint(angle: number): CorePoint {
  return { x: limit.at.x + limit.r * Math.cos(angle), y: limit.at.y + limit.r * Math.sin(angle) };
}

/** Боковая стенка колб: от верха через горлышко к низу; `side` — −1 слева, 1 справа. */
function getWallPath(side: number): string {
  const edge = 150 + side * glass.half;
  const neck = 150 + side * 4;
  return [
    `M${edge} ${glass.top}`,
    `C${edge} ${glass.top + 90} ${neck} ${glass.neck - 40} ${neck} ${glass.neck}`,
    `C${neck} ${glass.neck + 40} ${edge} ${glass.bottom - 90} ${edge} ${glass.bottom}`,
  ].join(' ');
}

/** Холмик минут в нижней колбе: высота растёт с наполнением. */
function getMoundPath(fill: number): string {
  const height = round(10 + 60 * fill);
  const half = round(22 + 34 * fill);
  return `M${150 - half} ${glass.bottom} Q150 ${glass.bottom - height * 2} ${150 + half} ${glass.bottom} Z`;
}

/**
 * Ядро H-03 «Часы экранного времени» (доска 23:390): песочные часы экранного времени — в
 * верхней колбе экраны, вниз сыплются минуты; сбоку дуга лимита, который задаёт родитель.
 * Контур пунктиром — это прототип. Частицы падают, по дуге движется ползунок лимита. На слое 2
 * подсвечена дуга лимита.
 */
export function buildScreenTimeClockCore(time: number): CoreShape[] {
  const fill = getFill(time);
  const left = getScreensLeft(fill);
  const frame = [
    buildLine(
      'cap-top',
      { x: 150 - glass.half - 8, y: glass.top },
      { x: 150 + glass.half + 8, y: glass.top },
      {
        styles: [CoreStyle.THICK],
      },
    ),
    buildLine(
      'cap-bottom',
      { x: 150 - glass.half - 8, y: glass.bottom },
      { x: 150 + glass.half + 8, y: glass.bottom },
      {
        styles: [CoreStyle.THICK],
      },
    ),
    buildShape(
      'wall-left',
      CoreTag.PATH,
      { d: getWallPath(-1) },
      { styles: [CoreStyle.DASHED, CoreStyle.GLOW] },
    ),
    buildShape(
      'wall-right',
      CoreTag.PATH,
      { d: getWallPath(1) },
      { styles: [CoreStyle.DASHED, CoreStyle.GLOW] },
    ),
  ];
  const screenShapes = Array.from({ length: screens.rows * screens.columns }, (_, index) => {
    const row = Math.floor(index / screens.columns);
    const column = index % screens.columns;
    const at = {
      x: 150 + (column - 1) * (screens.size.x + screens.gap),
      y: screens.top + row * (screens.size.y + screens.gap),
    };
    // Экраны уходят снизу вверх: последние в списке — первые к горлышку.
    const gone = index >= left;
    return buildRect(`screen-${index}`, at, screens.size, {
      styles: gone ? [CoreStyle.DASHED, CoreStyle.DIM] : [CoreStyle.FILLED, CoreStyle.GLOW],
    });
  });
  const grainShapes = Array.from({ length: grains }, (_, index) => {
    const phase = toFraction(fallSpeed * time + index / grains);
    return buildCircle(
      `grain-${index}`,
      { x: 150, y: mix(glass.neck - 8, glass.bottom - 20, phase) },
      2,
      {
        tone: CoreTone.LIGHT,
        styles: [CoreStyle.SOLID],
      },
    );
  });
  const mound = buildShape(
    'mound',
    CoreTag.PATH,
    { d: getMoundPath(fill) },
    {
      styles: [CoreStyle.FILLED, CoreStyle.GLOW],
    },
  );
  const arcFrom = getLimitPoint(limit.from);
  const arcTo = getLimitPoint(limit.to);
  const arc = buildShape(
    'limit',
    CoreTag.PATH,
    {
      d: `M${round(arcFrom.x)} ${round(arcFrom.y)} A${limit.r} ${limit.r} 0 0 1 ${round(arcTo.x)} ${round(arcTo.y)}`,
    },
    {
      tone: CoreTone.RULE,
      styles: [CoreStyle.GLOW, CoreStyle.THICK],
      lit: MissionLayer.ENGINEERING,
    },
  );
  // Ползунок идёт по дуге снизу вверх вместе с наполнением.
  const knob = buildCircle('limit-knob', getLimitPoint(mix(limit.from, limit.to, fill)), 6, {
    tone: CoreTone.RULE,
    styles: [CoreStyle.SOLID, CoreStyle.GLOW],
  });
  return [...frame, ...screenShapes, mound, ...grainShapes, arc, knob];
}
