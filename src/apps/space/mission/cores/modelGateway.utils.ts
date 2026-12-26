import { CoreStyle, CoreTone, MissionLayer } from '../mission.enums.ts';
import {
  buildCircle,
  buildEllipse,
  buildLine,
  buildPolyline,
  buildRect,
} from './coreShape.utils.ts';
import type { CoreShape } from '../mission.types.ts';
import type { CorePoint } from './coreShape.utils.ts';

/** Вершин у верхнего края плоскости DTO; нижний край повторяет верхний. */
const dtoPoints = 8;

/** Кольца-мапперы: над внутренней моделью и под ней. */
const mappers = [
  { id: 'mapper-view', y: 140 },
  { id: 'mapper-api', y: 255 },
];

/** Узлы внутренней модели на плоскости домена. */
const domainNodes: readonly CorePoint[] = [
  { x: 115, y: 197 },
  { x: 140, y: 186 },
  { x: 165, y: 200 },
  { x: 190, y: 190 },
  { x: 150, y: 210 },
];
const domainLinks: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [1, 4],
  [4, 2],
];

/** Колебание формы ответа API: частота, рад/с, и размах, px. */
const wave = { speed: 1.4, amplitude: 7 };

/** Верхний край плоскости DTO: зигзаг, вершины колеблются со сдвигом фаз. */
export function getDtoEdge(time: number): CorePoint[] {
  return Array.from({ length: dtoPoints }, (_, index) => ({
    x: 82 + index * (136 / (dtoPoints - 1)),
    y: 305 + (index % 2 === 0 ? -10 : 10) + wave.amplitude * Math.sin(wave.speed * time + index),
  }));
}

/**
 * Ядро G-01 «Шлюз моделей» (доска 23:390): внизу DTO — форма ответа API, в центре внутренняя
 * модель, сверху строки таблицы; между ними кольца-мапперы. Форма DTO колеблется (контракт
 * меняется), колебание гаснет на нижнем маппере, строки таблицы неподвижны. На слое 2
 * подсвечены мапперы.
 */
export function buildModelGatewayCore(time: number): CoreShape[] {
  const rows = Array.from({ length: 4 }, (_, row) =>
    buildRect(
      `row-${row}`,
      { x: 150, y: 52 + row * 18 },
      { x: 120, y: 13 },
      {
        styles: row === 0 ? [CoreStyle.FILLED] : [],
      },
    ),
  );
  const rings = mappers.flatMap((mapper, index) => {
    // Нижний маппер принимает колебание DTO и гасит его: его кольцо чуть дышит.
    const sway = index === 1 ? 2 * Math.sin(wave.speed * time) : 0;
    return [
      buildEllipse(
        mapper.id,
        { x: 150, y: mapper.y },
        { x: 75, y: 13 + sway },
        {
          styles: [CoreStyle.GLOW, CoreStyle.THICK],
          lit: MissionLayer.ENGINEERING,
        },
      ),
      buildCircle(`${mapper.id}-left`, { x: 75, y: mapper.y }, 4, { styles: [CoreStyle.SOLID] }),
      buildCircle(`${mapper.id}-right`, { x: 225, y: mapper.y }, 4, {
        styles: [CoreStyle.SOLID],
      }),
    ];
  });
  const domain = [
    buildEllipse('domain', { x: 150, y: 198 }, { x: 80, y: 22 }, { styles: [CoreStyle.FILLED] }),
    ...domainLinks.map(([from, to]) => {
      const start = domainNodes[from] ?? { x: 0, y: 0 };
      const end = domainNodes[to] ?? { x: 0, y: 0 };
      return buildLine(`link-${from}-${to}`, start, end, { styles: [CoreStyle.DIM] });
    }),
    ...domainNodes.map((node, index) =>
      buildCircle(`entity-${index}`, node, 3, { styles: [CoreStyle.SOLID, CoreStyle.GLOW] }),
    ),
  ];
  const edge = getDtoEdge(time);
  const outline = [...edge, ...edge.map((point) => ({ x: point.x, y: point.y + 20 })).toReversed()];
  const dto = buildPolyline(
    'dto',
    outline,
    { tone: CoreTone.RULE, styles: [CoreStyle.FILLED, CoreStyle.GLOW] },
    true,
  );
  return [...rows, ...domain, ...rings, dto];
}
