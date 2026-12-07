import { CoreStyle, CoreTone, MissionLayer } from '../mission.enums.ts';
import {
  buildCircle,
  buildEllipse,
  buildLine,
  buildRect,
  mix,
  toFraction,
} from './coreShape.utils.ts';
import type { CoreShape } from '../mission.types.ts';

/** Цикл подъёма токена, с; токены идут со сдвигом на четверть цикла. */
const cycle = 8;

/** Высота старта токенов и кольца-интерпретатора. */
const tokenStart = 345;
const ringY = 200;

/** Доля цикла, после которой токен дошёл до кольца. */
const arrival = 0.75;

/**
 * Токены метаданных: тип поля и номер слота на кольце. Последний — неподдерживаемый тип:
 * у него нет слота и поля, он гаснет у кольца.
 */
const tokens = [
  { id: 'input', slot: 0 },
  { id: 'toggle', slot: 1 },
  { id: 'slider', slot: 2 },
  { id: 'unknown', slot: -1 },
];

/** Слоты кольца по x. */
const slotX = [100, 150, 200];

/** Подъём токена: доля цикла в [0, 1), высота и прозрачность. */
export function getToken(index: number, time: number): { phase: number; y: number; fade: number } {
  const phase = toFraction(time / cycle + index / tokens.length);
  const rise = Math.min(phase / arrival, 1);
  const unsupported = tokens[index]?.slot === -1;
  const fade = unsupported && phase > arrival ? 1 - (phase - arrival) / (1 - arrival) : 1;
  return { phase, y: mix(tokenStart, ringY + 18, rise), fade };
}

/**
 * Ядро G-03 «Интерпретатор метаданных» (доска 23:390): снизу поднимаются метаданные с сервера —
 * оранжевые токены; кольцо-интерпретатор со слотами поддерживаемых типов собирает из них поля
 * над собой: ввод, переключатель, ползунок. Дошедший токен зажигает свой слот и поле;
 * токен неподдерживаемого типа гаснет у кольца. На слое 2 подсвечено кольцо.
 */
export function buildMetadataInterpreterCore(time: number): CoreShape[] {
  const states = tokens.map((_, index) => getToken(index, time));
  function isArrived(slot: number): boolean {
    return states.some((state, index) => tokens[index]?.slot === slot && state.phase >= arrival);
  }
  function getFieldStyles(slot: number): CoreStyle[] {
    return isArrived(slot) ? [CoreStyle.GLOW, CoreStyle.THICK] : [CoreStyle.DIM];
  }
  const fields = [
    buildRect('field-input', { x: 150, y: 60 }, { x: 130, y: 18 }, { styles: getFieldStyles(0) }),
    buildRect('field-toggle', { x: 118, y: 96 }, { x: 34, y: 16 }, { styles: getFieldStyles(1) }),
    buildCircle('field-toggle-knob', { x: 109, y: 96 }, 5, { styles: [CoreStyle.SOLID] }),
    buildRect('field-select', { x: 182, y: 96 }, { x: 66, y: 16 }, { styles: getFieldStyles(1) }),
    buildLine(
      'field-slider',
      { x: 90, y: 130 },
      { x: 210, y: 130 },
      {
        styles: getFieldStyles(2),
      },
    ),
    buildCircle('field-slider-knob', { x: 90 + 120 * toFraction(time / cycle), y: 130 }, 5, {
      styles: [CoreStyle.SOLID, CoreStyle.GLOW],
    }),
  ];
  const ring = [
    buildEllipse(
      'interpreter',
      { x: 150, y: ringY },
      { x: 85, y: 16 },
      {
        styles: [CoreStyle.FILLED, CoreStyle.THICK],
        lit: MissionLayer.ENGINEERING,
      },
    ),
    ...slotX.map((x, slot) =>
      buildRect(
        `slot-${slot}`,
        { x, y: ringY + 14 },
        { x: 14, y: 8 },
        {
          styles: isArrived(slot) ? [CoreStyle.SOLID, CoreStyle.GLOW] : [CoreStyle.FILLED],
        },
      ),
    ),
  ];
  const tokenShapes = tokens.map((token, index) => {
    const state = states[index] ?? { y: tokenStart, fade: 1 };
    const x = token.slot === -1 ? 230 : (slotX[token.slot] ?? 150);
    return buildRect(
      `token-${token.id}`,
      { x, y: state.y },
      { x: 22, y: 11 },
      {
        tone: CoreTone.RULE,
        styles: token.slot === -1 ? [CoreStyle.DASHED] : [CoreStyle.FILLED, CoreStyle.GLOW],
        opacity: state.fade,
      },
    );
  });
  return [...fields, ...ring, ...tokenShapes];
}
