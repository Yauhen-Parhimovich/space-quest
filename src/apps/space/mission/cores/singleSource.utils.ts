import { CoreStyle, CoreTag, CoreTone, MissionLayer } from '../mission.enums.ts';
import {
  buildCircle,
  buildLine,
  buildPolyline,
  buildRect,
  buildShape,
  getSplinePoint,
  round,
  sampleSpline,
  toFraction,
} from './coreShape.utils.ts';
import type { CoreShape } from '../mission.types.ts';
import type { CorePoint } from './coreShape.utils.ts';

/** Кристалл источника: вершины и вращение средней грани, рад/с. */
const crystal = { top: 245, middle: 295, bottom: 355, half: 38, spin: 0.5 };

/** Приложения: карточки документа (Professional) слева, планета с орбитой (Space) справа. */
const documentAt: CorePoint = { x: 82, y: 72 };
const planetAt: CorePoint = { x: 222, y: 78 };

/** Потоки частиц от кристалла к приложениям: опорные точки кривых. */
const streams: ReadonlyArray<{ id: string; route: readonly CorePoint[] }> = [
  {
    id: 'professional',
    route: [
      { x: 150, y: crystal.top },
      { x: 112, y: 190 },
      { x: 92, y: 140 },
      { x: documentAt.x, y: documentAt.y + 30 },
    ],
  },
  {
    id: 'space',
    route: [
      { x: 150, y: crystal.top },
      { x: 190, y: 190 },
      { x: 212, y: 140 },
      { x: planetAt.x, y: planetAt.y + 28 },
    ],
  },
];

/** Частиц в потоке и скорость, долей пути в секунду. */
const particles = 6;
const flowSpeed = 0.3;

/**
 * Сбой: цикл, с, и окна долей цикла, когда поток стоит (у каждого своё) — второй при этом
 * продолжает, приложения независимы.
 */
const outage = {
  cycle: 14,
  windows: [
    [0.55, 0.7],
    [0.85, 0.98],
  ],
};

/** Поток стоит в момент `time`. */
export function checkOutage(stream: number, time: number): boolean {
  const phase = toFraction(time / outage.cycle);
  const window = outage.windows[stream];
  return window !== undefined && phase >= (window[0] ?? 1) && phase < (window[1] ?? 1);
}

/**
 * Ядро H-04 «Единый источник» (доска 23:390): внизу кристалл — общий типизированный источник
 * данных. Из него два потока частиц: слева собираются карточки документа (Professional), справа —
 * планета с орбитой (Space). Частицы поднимаются по двум кривым, кристалл медленно вращается;
 * при сбое одного потока второй продолжает. На слое 2 подсвечен кристалл.
 */
export function buildSingleSourceCore(time: number): CoreShape[] {
  const turn = 0.7 * Math.sin(crystal.spin * time);
  const ridge = 150 + crystal.half * turn;
  const left = { x: 150 - crystal.half, y: crystal.middle };
  const right = { x: 150 + crystal.half, y: crystal.middle };
  const top = { x: 150, y: crystal.top };
  const bottom = { x: 150, y: crystal.bottom };
  const ridgePoint = { x: ridge, y: crystal.middle + 6 };
  const source = [
    buildPolyline(
      'crystal',
      [top, right, bottom, left],
      {
        tone: CoreTone.RULE,
        styles: [CoreStyle.FILLED, CoreStyle.GLOW, CoreStyle.THICK],
        lit: MissionLayer.ENGINEERING,
      },
      true,
    ),
    buildPolyline('crystal-ridge', [left, ridgePoint, right], { tone: CoreTone.RULE }),
    buildLine('crystal-edge-top', top, ridgePoint, { tone: CoreTone.RULE }),
    buildLine('crystal-edge-bottom', ridgePoint, bottom, {
      tone: CoreTone.RULE,
      styles: [CoreStyle.DIM],
    }),
  ];
  const stopped = streams.map((_, index) => checkOutage(index, time));
  const lines = streams.map((stream, index) =>
    buildPolyline(`stream-${stream.id}`, sampleSpline(stream.route, 24), {
      styles: stopped[index] === true ? [CoreStyle.DOTTED, CoreStyle.DIM] : [CoreStyle.DOTTED],
    }),
  );
  const grains = streams.flatMap((stream, index) =>
    Array.from({ length: particles }, (_, particle) =>
      buildCircle(
        `stream-${stream.id}-${particle}`,
        getSplinePoint(stream.route, toFraction(flowSpeed * time + particle / particles)),
        2.5,
        {
          tone: CoreTone.LIGHT,
          styles: [CoreStyle.SOLID, CoreStyle.GLOW],
          opacity: stopped[index] === true ? 0 : 1,
        },
      ),
    ),
  );
  const documentCards = Array.from({ length: 3 }, (_, card) =>
    buildRect(
      `document-${card}`,
      { x: documentAt.x + card * 7, y: documentAt.y - card * 7 },
      { x: 50, y: 34 },
      {
        styles: card === 2 ? [CoreStyle.FILLED, CoreStyle.GLOW] : [CoreStyle.DIM],
      },
    ),
  );
  const planet = [
    buildCircle('planet', planetAt, 20, {
      styles: [CoreStyle.FILLED, CoreStyle.GLOW, CoreStyle.THICK],
    }),
    buildShape(
      'planet-orbit',
      CoreTag.ELLIPSE,
      {
        cx: planetAt.x,
        cy: planetAt.y,
        rx: 38,
        ry: 9,
        transform: `rotate(-18 ${planetAt.x} ${planetAt.y})`,
      },
      { tone: CoreTone.RULE },
    ),
    buildCircle(
      'planet-moon',
      {
        x: planetAt.x + 38 * Math.cos(0.8 * time),
        y: planetAt.y + 9 * Math.sin(0.8 * time) - round(12 * Math.cos(0.8 * time)),
      },
      3,
      { tone: CoreTone.RULE, styles: [CoreStyle.SOLID] },
    ),
  ];
  return [...lines, ...grains, ...source, ...documentCards, ...planet];
}
