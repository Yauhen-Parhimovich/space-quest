import { CoreStyle, CoreTag, CoreTone, MissionLayer } from '../mission.enums.ts';
import {
  buildCircle,
  buildEllipse,
  buildLine,
  buildRect,
  buildShape,
  mix,
  round,
  toFraction,
} from './coreShape.utils.ts';
import type { CoreShape } from '../mission.types.ts';

/** Платформы поколений: верхняя — новое, нижняя — прежнее. */
const upper = { y: 115, rx: 92, ry: 18 };
const lower = { y: 305, rx: 92, ry: 16 };

/** Лучи переноса по x; модуль идёт по лучу за цикл, лучи сдвинуты на треть цикла. */
const lanes = [105, 150, 195];
const cycle = 6;

/** Модули, уже перенесённые на верхнюю платформу: прежний оранжевый контур. */
const inherited = [118, 182];

/** Вращение орбиты ядра нового поколения, град/с; дыхание нижней платформы, рад/с. */
const spin = 40;
const fadeSpeed = 0.5;

/** Модуль на луче: высота по доле цикла. */
export function getLiftY(lane: number, time: number): number {
  return mix(lower.y - 8, upper.y - 8, toFraction(time / cycle + lane / lanes.length));
}

/**
 * Ядро G-06 «Поколения» (доска 23:390): два поколения продукта — две платформы. Нижняя
 * приглушена и медленно гаснет; лучи поднимают с неё проверенные модули на верхнюю, к ядру
 * нового поколения, которое вращается. Перенесённые модули сохраняют оранжевый контур —
 * проверенное наследие. На слое 2 подсвечены лучи.
 */
export function buildGenerationsCore(time: number): CoreShape[] {
  const fade = 0.55 + 0.2 * Math.sin(fadeSpeed * time);
  const lowerShapes = [
    buildEllipse(
      'lower',
      { x: 150, y: lower.y },
      { x: lower.rx, y: lower.ry },
      {
        tone: CoreTone.RULE,
        styles: [CoreStyle.DASHED, CoreStyle.FILLED],
        opacity: fade,
      },
    ),
    ...lanes.map((x, lane) =>
      buildRect(
        `legacy-${lane}`,
        { x, y: lower.y - 8 },
        { x: 18, y: 14 },
        {
          tone: CoreTone.RULE,
          opacity: fade * 0.6,
        },
      ),
    ),
  ];
  const beams = lanes.flatMap((x, lane) => [
    buildLine(
      `beam-${lane}`,
      { x, y: lower.y - 8 },
      { x, y: upper.y },
      {
        styles: [CoreStyle.DOTTED],
        lit: MissionLayer.ENGINEERING,
      },
    ),
    buildRect(
      `lift-${lane}`,
      { x, y: getLiftY(lane, time) },
      { x: 18, y: 14 },
      {
        tone: CoreTone.RULE,
        styles: [CoreStyle.FILLED, CoreStyle.GLOW],
      },
    ),
  ]);
  const upperShapes = [
    buildEllipse(
      'upper',
      { x: 150, y: upper.y },
      { x: upper.rx, y: upper.ry },
      {
        styles: [CoreStyle.FILLED, CoreStyle.GLOW, CoreStyle.THICK],
      },
    ),
    ...inherited.map((x, index) =>
      buildRect(
        `inherited-${index}`,
        { x, y: upper.y - 8 },
        { x: 18, y: 14 },
        {
          tone: CoreTone.RULE,
          styles: [CoreStyle.THICK],
        },
      ),
    ),
    buildCircle('core', { x: 150, y: 82 }, 15, {
      styles: [CoreStyle.FILLED, CoreStyle.GLOW, CoreStyle.THICK],
    }),
    buildCircle('core-heart', { x: 150, y: 82 }, 5, { styles: [CoreStyle.SOLID] }),
    buildShape('core-orbit', CoreTag.ELLIPSE, {
      cx: 150,
      cy: 82,
      rx: 28,
      ry: 7,
      transform: `rotate(${round(spin * time)} 150 82)`,
    }),
  ];
  return [...lowerShapes, ...beams, ...upperShapes];
}
