import { CoreStyle, CoreTone, MissionLayer } from '../mission.enums.ts';
import { buildCircle, buildPolyline, toFraction } from './coreShape.utils.ts';
import type { CoreShape } from '../mission.types.ts';
import type { CorePoint } from './coreShape.utils.ts';

/** Спираль: низ и верх по y, радиус у зерна и наверху, число витков. */
const spiral = { bottom: 345, top: 50, from: 12, to: 95, turns: 3.5, steps: 140 };

/** Сплошная часть спирали — до этой доли высоты (базовый этап работает), выше — пунктир. */
const built = 0.62;

/** Версии — узлы на витках, доли высоты. */
const versions = [0.12, 0.28, 0.44, 0.6];
const plans = [0.78, 0.95];

/** Вращение спирали, рад/с; скорость огонька, долей сплошной части в секунду; мерцание, рад/с. */
const spin = 0.25;
const lightSpeed = 0.15;
const flicker = 4;

/** Точка спирали на доле высоты `amount`: витки — эллипсы в перспективе. */
export function getSpiralPoint(amount: number, time: number): CorePoint {
  const angle = amount * spiral.turns * Math.PI * 2 + spin * time;
  const radius = spiral.from + (spiral.to - spiral.from) * amount;
  return {
    x: 150 + radius * Math.cos(angle),
    y: spiral.bottom - (spiral.bottom - spiral.top) * amount + 0.18 * radius * Math.sin(angle),
  };
}

function sample(from: number, to: number, time: number): CorePoint[] {
  const count = Math.round((to - from) * spiral.steps);
  return Array.from({ length: count + 1 }, (_, step) =>
    getSpiralPoint(from + ((to - from) * step) / count, time),
  );
}

/**
 * Ядро H-01 «Спираль итераций» (доска 23:390): из маленького зерна — собственной потребности —
 * поднимается спираль итераций, узлы на витках — версии. Нижние витки сплошные (базовый этап
 * работает), верхние — пунктир: продукт продолжает дорабатываться. Свет бежит по спирали вверх,
 * на конце мерцает новый узел; спираль медленно вращается. На слое 2 подсвечены версии.
 */
export function buildIterationSpiralCore(time: number): CoreShape[] {
  const light = getSpiralPoint(toFraction(lightSpeed * time) * built, time);
  return [
    buildPolyline('plan', sample(built, 1, time), { styles: [CoreStyle.DASHED, CoreStyle.DIM] }),
    buildPolyline('built', sample(0, built, time), { styles: [CoreStyle.GLOW, CoreStyle.THICK] }),
    ...versions.map((amount, index) =>
      buildCircle(`version-${index}`, getSpiralPoint(amount, time), 5, {
        styles: [CoreStyle.SOLID, CoreStyle.GLOW],
        lit: MissionLayer.ENGINEERING,
      }),
    ),
    ...plans.map((amount, index) =>
      buildCircle(`plan-${index}`, getSpiralPoint(amount, time), 4, { styles: [CoreStyle.DIM] }),
    ),
    buildCircle('next', getSpiralPoint(built + 0.04, time), 6, {
      tone: CoreTone.LIGHT,
      styles: [CoreStyle.SOLID, CoreStyle.GLOW],
      opacity: 0.55 + 0.45 * Math.sin(flicker * time),
    }),
    buildCircle('light', light, 4, {
      tone: CoreTone.LIGHT,
      styles: [CoreStyle.SOLID, CoreStyle.GLOW],
    }),
    buildCircle('need', getSpiralPoint(0, time), 9, {
      tone: CoreTone.RULE,
      styles: [CoreStyle.THICK],
    }),
    buildCircle('need-seed', getSpiralPoint(0, time), 4, {
      tone: CoreTone.RULE,
      styles: [CoreStyle.SOLID, CoreStyle.GLOW],
    }),
  ];
}
