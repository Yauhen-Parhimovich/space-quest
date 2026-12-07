import { CoreStyle, CoreTone, MissionLayer } from '../mission.enums.ts';
import { buildEllipse, buildRect } from './coreShape.utils.ts';
import type { CoreShape } from '../mission.types.ts';

/** Башня модулей: колонки по x, ряды сверху вниз. */
const columns = [100, 150, 200];
const tower = { top: 50, step: 40, rows: 8, module: { x: 42, y: 26 } };

/** Фронт миграции: середина хода, размах, px, и скорость, рад/с (петля вверх-вниз). */
const front = { middle: 205, amplitude: 95, speed: 0.3 };

/** Высота фронта миграции: плавно поднимается и возвращается. */
export function getFrontY(time: number): number {
  return front.middle - front.amplitude * Math.sin(front.speed * time);
}

/**
 * Модуль переписан, если фронт ниже его. В ряду, который фронт пересекает, переписана доля
 * модулей слева направо по высоте фронта внутри ряда.
 */
export function checkMigrated(row: number, column: number, frontY: number): boolean {
  const top = tower.top + row * tower.step - tower.module.y / 2;
  const share = (frontY - top) / tower.module.y;
  return share >= 1 || (share > 0 && column < Math.round(share * columns.length));
}

/**
 * Ядро G-04 «Фронт миграции» (доска 23:390): продукт — башня модулей; внизу старые модули
 * оранжевым пунктиром, вверху переписанные, сплошным цианом; между ними светящаяся плоскость
 * фронта, в её ряду модули переведены наполовину. Фронт ходит петлёй, модули за ним
 * «перекрашиваются», башня всё время цела. На слое 2 подсвечен фронт.
 */
export function buildMigrationFrontCore(time: number): CoreShape[] {
  const frontY = getFrontY(time);
  const modules = Array.from({ length: tower.rows }, (_, row) =>
    columns.map((x, column) => {
      const at = { x, y: tower.top + row * tower.step };
      if (checkMigrated(row, column, frontY)) {
        return buildRect(`module-${row}-${column}`, at, tower.module, {
          styles: [CoreStyle.FILLED, CoreStyle.GLOW],
        });
      }
      return buildRect(`module-${row}-${column}`, at, tower.module, {
        tone: CoreTone.RULE,
        styles: [CoreStyle.DASHED],
      });
    }),
  ).flat();
  const plane = buildEllipse(
    'front',
    { x: 150, y: frontY },
    { x: 92, y: 12 },
    {
      styles: [CoreStyle.FILLED, CoreStyle.GLOW, CoreStyle.THICK],
      lit: MissionLayer.ENGINEERING,
    },
  );
  return [...modules, plane];
}
