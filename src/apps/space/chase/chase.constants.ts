import { SectorId } from '@modules/content';

import type { NozzlePoint, SpritePoint } from './chase.types.ts';

/**
 * Полёт слоями (9.R10, прототип `ship-chase` принят автором 07.12): корабль — отдельная картинка,
 * небо-панорама проворачивается по курсу, астероиды и пыль летят навстречу, станции впереди
 * растут при подлёте. Координаты частиц — в условных единицах камеры, расстояния станций —
 * в долях карты полёта.
 */

/**
 * DQ-01 со спины (10.D10, прототип `cinematic-flight` v3 утверждён автором 23.12): сопла к зрителю,
 * нос уходит вглубь вверх-вправо. Пропорции картинки (с полями) и точки в долях её размера.
 */
export const SHIP_SPRITE_RATIO = 940 / 577;
/** Сопла: центр и радиус в долях ширины картинки. */
export const SHIP_NOZZLES: readonly NozzlePoint[] = [
  { u: 0.101, v: 0.667, radius: 0.083 },
  { u: 0.628, v: 0.797, radius: 0.096 },
];
export const SHIP_NOSE: SpritePoint = { u: 0.955, v: 0.17 };
/** Середина кормы между соплами: от неё к носу — направление «вперёд» на картинке. */
export const SHIP_TAIL: SpritePoint = { u: 0.365, v: 0.73 };
/** Центр масс: вокруг него корабль кренится на поворотах. */
export const SHIP_PIVOT: SpritePoint = { u: 0.5, v: 0.52 };
/** Крепление выноски метки — над левой гондолой, чтобы метка не закрывала станции по курсу. */
export const SHIP_TAG_POINT: SpritePoint = { u: 0.2, v: 0.3 };

/** Лист астероидов: 3×2 одинаковые ячейки. */
export const ASTEROID_COLUMNS = 3;
export const ASTEROID_ROWS = 2;

/** Частиц в поле; на `low` и в портретном кадре — вдвое меньше. */
export const ROCK_COUNT = 26;
export const DUST_COUNT = 220;

/**
 * Пыль полосами: длина хвоста (px на единицу глубины) на предельной скорости и прибавка при
 * растяжении звёзд 1 (разгон киношного перелёта 10.D9).
 */
export const DUST_STREAK = 140;
export const STAR_STRETCH = 420;

/** Глубина поля: ближе `FIELD_NEAR` частица пролетела, дальше `FIELD_FAR` — ещё не видна. */
export const FIELD_NEAR = 0.25;
export const FIELD_FAR = 13;
/** Новая частица появляется в глубине не ближе этого. */
export const FIELD_SPAWN_NEAR = 6;
/** Частица ушла вбок за кадр: |x / z| больше этого. */
export const FIELD_SIDE_LIMIT = 2.2;
/** Астероиды ближе этого рисуются перед кораблём. */
export const ROCK_FRONT_DEPTH = 2.2;

/** Скорость поля навстречу: дрейф стоящего корабля и прибавка на предельной скорости. */
export const FIELD_DRIFT_SPEED = 0.25;
export const FIELD_FLIGHT_SPEED = 16;

/** Станции видны в конусе ±этого угла от носа (рад); у самой станции — прямо по курсу. */
export const STATION_VIEW_ANGLE = 1;
export const STATION_NEAR_DISTANCE = 0.05;
/** Спрайт станции появляется с этого размера (px), до него — только огонёк. */
export const STATION_SPRITE_MIN = 26;

/** Высота станций над горизонтом кадра: у каждой своя, чтобы не стояли в одну линию. */
export const STATION_LIFTS: Readonly<Record<string, number>> = {
  [SectorId.FORGE]: -0.3,
  [SectorId.HELIX]: 0.2,
  [SectorId.CHRONOS]: -0.1,
  [SectorId.ASTERION]: 0.35,
  [SectorId.NEXUS]: -0.2,
  [SectorId.RELAY]: 0.1,
  [SectorId.ECHO]: -0.4,
};

/** Небо: высота панорамы от высоты кадра (запас на крен) и полный оборот курса — 4 её высоты. */
export const SKY_HEIGHT_RATIO = 1.25;
export const SKY_TURN_RATIO = 4;

/** Покачивание корабля: период, с, и размах, px. */
export const SHIP_SWAY_SECONDS = 6;
export const SHIP_SWAY_PX = 2;

/** Кольцо скана расходится от корабля за это время, мс. */
export const SCAN_RING_MS = 1100;

/** Камера: предел крена (градусы) и приближение на полной тяге. */
export const CAMERA_BANK_LIMIT = 2;
export const CAMERA_THRUST_ZOOM = 0.03;

/**
 * Корабль на повороте: крен спрайта (градусы на рад/с угловой скорости курса, предел) и снос
 * вбок (доля ширины кадра на рад/с) — камера отстаёт от корабля.
 */
export const SHIP_ROLL_PER_TURN = 11;
export const SHIP_ROLL_LIMIT = 18;
export const SHIP_SLIDE_PER_TURN = 0.022;
