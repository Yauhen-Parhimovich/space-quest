import { CoreStyle, CoreTone, MissionLayer } from '../mission.enums.ts';
import {
  buildCircle,
  buildPolyline,
  buildRect,
  getSplinePoint,
  sampleSpline,
  toFraction,
} from './coreShape.utils.ts';
import type { CoreShape } from '../mission.types.ts';
import type { CorePoint } from './coreShape.utils.ts';

/** Карточки услуг сверху по x; выбранная меняется по очереди каждый цикл пути, с. */
const services = [85, 150, 215];
const serviceY = 60;
const cycle = 4;

/** Шаги пути от карточки к слоту записи. */
const steps: readonly CorePoint[] = [
  { x: 110, y: 150 },
  { x: 175, y: 205 },
  { x: 205, y: 255 },
];

/** Календарь: 6 колонок × 3 ряда; последние 2 колонки — в стадии доработки (пунктир). */
const calendar = { left: 92, top: 300, cell: { x: 18, y: 13 }, gap: 5, columns: 6, rows: 3 };
const draftFrom = 4;
const slot = { row: 0, column: 3 };

/** Доля цикла, после которой огонёк у слота и слот вспыхивает. */
const arrival = 0.9;

function getCellCenter(row: number, column: number): CorePoint {
  return {
    x: calendar.left + column * (calendar.cell.x + calendar.gap) + calendar.cell.x / 2,
    y: calendar.top + row * (calendar.cell.y + calendar.gap) + calendar.cell.y / 2,
  };
}

/** Опорные точки пути от выбранной карточки до слота записи. */
export function getRoute(service: number): CorePoint[] {
  const slotCenter = getCellCenter(slot.row, slot.column);
  return [
    { x: services[service] ?? 150, y: serviceY + 16 },
    ...steps,
    { x: slotCenter.x, y: slotCenter.y - 8 },
  ];
}

/** Выбранная услуга и доля пути огонька в момент `time`. */
export function getJourney(time: number): { service: number; phase: number } {
  return {
    service: Math.floor(time / cycle) % services.length,
    phase: toFraction(time / cycle),
  };
}

/**
 * Ядро H-02 «Путь клиента» (доска 23:390): сверху выбор услуги — карточки, ниже шаги пути и
 * календарь со слотом записи; часть календаря пунктиром — сервис в стадии доработки. Огонёк
 * проходит путь от выбранной карточки к слоту, слот вспыхивает; карточки подсвечиваются по
 * очереди. На слое 2 подсвечен путь.
 */
export function buildClientPathCore(time: number): CoreShape[] {
  const { service, phase } = getJourney(time);
  const route = getRoute(service);
  const cards = services.map((x, index) =>
    buildRect(
      `service-${index}`,
      { x, y: serviceY },
      { x: 52, y: 32 },
      {
        styles: index === service ? [CoreStyle.FILLED, CoreStyle.GLOW, CoreStyle.THICK] : [],
      },
    ),
  );
  const path = buildPolyline('path', sampleSpline(route, 40), {
    styles: [CoreStyle.DOTTED, CoreStyle.GLOW],
    lit: MissionLayer.ENGINEERING,
  });
  const marks = steps.map((step, index) =>
    buildCircle(`step-${index}`, step, 4, { styles: [CoreStyle.SOLID, CoreStyle.GLOW] }),
  );
  const cells = Array.from({ length: calendar.rows }, (_row, row) =>
    Array.from({ length: calendar.columns }, (_, column) => {
      const at = getCellCenter(row, column);
      if (row === slot.row && column === slot.column) {
        return buildRect('slot', at, calendar.cell, {
          tone: CoreTone.RULE,
          styles: phase >= arrival ? [CoreStyle.SOLID, CoreStyle.GLOW] : [CoreStyle.FILLED],
        });
      }
      return buildRect(`cell-${row}-${column}`, at, calendar.cell, {
        styles: column >= draftFrom ? [CoreStyle.DASHED, CoreStyle.DIM] : [CoreStyle.FILLED],
      });
    }),
  ).flat();
  const light = buildCircle('light', getSplinePoint(route, Math.min(phase / arrival, 1)), 5, {
    tone: CoreTone.RULE,
    styles: [CoreStyle.SOLID, CoreStyle.GLOW],
  });
  return [...cards, path, ...marks, ...cells, light];
}
