import {
  ASTEROID_COLUMNS,
  ASTEROID_ROWS,
  DUST_COUNT,
  DUST_STREAK,
  FIELD_FAR,
  FIELD_NEAR,
  FIELD_SIDE_LIMIT,
  FIELD_SPAWN_NEAR,
  ROCK_COUNT,
  SHIP_NOSE,
  SHIP_ROLL_LIMIT,
  SHIP_ROLL_PER_TURN,
  SHIP_SLIDE_PER_TURN,
  SHIP_SPRITE_RATIO,
  SHIP_TAIL,
  STAR_STRETCH,
  STATION_LIFTS,
  STATION_NEAR_DISTANCE,
  STATION_VIEW_ANGLE,
} from './chase.constants.ts';
import type { FlightSystem, ShipState } from '../flight';
import type {
  ChaseField,
  ChaseLayout,
  ChaseSystem,
  FieldItem,
  RandomSource,
  ScreenPoint,
  StationView,
} from './chase.types.ts';

/** Генератор mulberry32: одно и то же зерно — одно и то же поле. */
export function createRandom(seed: number): RandomSource {
  let state = seed >>> 0;
  return function next(): number {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Разница углов в −π…π. */
export function getAngleDelta(to: number, from: number): number {
  let delta = to - from;
  while (delta > Math.PI) {
    delta -= Math.PI * 2;
  }
  while (delta < -Math.PI) {
    delta += Math.PI * 2;
  }
  return delta;
}

/** Плавное приближение к цели: за `seconds` проходится доля `1 − e^(−rate·t)` пути. */
export function easeTowards(
  current: number,
  target: number,
  rate: number,
  seconds: number,
): number {
  return current + (target - current) * (1 - Math.exp(-rate * seconds));
}

/**
 * Новая частица: в глубине (`far`) или где угодно по полю (первое заполнение). Облако — в
 * единицах камеры; у пыли размер и спрайт не используются.
 */
function spawnItem(random: RandomSource, far: boolean): FieldItem {
  return {
    z: far
      ? FIELD_SPAWN_NEAR + random() * (FIELD_FAR - 1 - FIELD_SPAWN_NEAR)
      : 0.8 + random() * (FIELD_FAR - 2),
    x: (random() - 0.5) * 9,
    y: (random() - 0.5) * 4.5,
    size: 0.25 + random() * 0.55,
    sprite: Math.floor(random() * ASTEROID_COLUMNS * ASTEROID_ROWS),
    rotation: random() * Math.PI * 2,
    spin: (random() - 0.5) * 0.6,
  };
}

function createItems(count: number, random: RandomSource): FieldItem[] {
  return Array.from({ length: count }, () => spawnItem(random, false));
}

/** Поле вокруг корабля; `light` — вдвое меньше частиц (пресет `low`, узкий экран). */
export function createField(random: RandomSource, light: boolean): ChaseField {
  const share = light ? 0.5 : 1;
  return {
    rocks: createItems(Math.round(ROCK_COUNT * share), random),
    dust: createItems(Math.round(DUST_COUNT * share), random),
  };
}

/**
 * Шаг поля: частицы летят навстречу со скоростью `speed` и проворачиваются вокруг камеры на
 * угол поворота курса; пролетевшие и ушедшие за кадр рождаются заново в глубине.
 */
export function moveField(
  items: readonly FieldItem[],
  random: RandomSource,
  speed: number,
  turn: number,
  seconds: number,
): FieldItem[] {
  const angle = -turn * seconds;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return items.map((item) => {
    const ahead = item.z - speed * seconds;
    const x = item.x * cos - ahead * sin;
    const z = item.x * sin + ahead * cos;
    if (z < FIELD_NEAR || z > FIELD_FAR || Math.abs(x / z) > FIELD_SIDE_LIMIT) {
      return spawnItem(random, true);
    }
    return { ...item, x, z, rotation: item.rotation + item.spin * seconds };
  });
}

/**
 * Раскладка кадра: камера сзади-сбоку (10.D10). Альбомный — корабль по центру высоты и чуть
 * левее (справа радар и сканер), нос уходит вглубь. Портретный — корабль меньше и левее в верхней
 * половине: нос и точка схода не упираются в правый край, снизу пульт и сканер. Точка схода —
 * впереди по оси корабля, над носом.
 */
export function getChaseLayout(width: number, height: number): ChaseLayout {
  const portrait = height > width;
  const shipWidth = portrait ? width * 0.66 : Math.min(width * 0.4, height * 0.78);
  const shipHeight = shipWidth / SHIP_SPRITE_RATIO;
  // Выше, чем в прототипе (0.66 / 0.6): сопла не уходят под пульт и сканер HUD.
  const centerX = portrait ? width * 0.38 : width * 0.43;
  const centerY = portrait ? height * 0.48 : height * 0.5;
  const shipX = centerX - shipWidth / 2;
  const shipY = centerY - shipHeight / 2;
  const forward = getShipForward();
  const lead = Math.max(width, height) * (portrait ? 0.08 : 0.09);
  return {
    shipX,
    shipY,
    shipWidth,
    shipHeight,
    vanish: {
      x: shipX + SHIP_NOSE.u * shipWidth + forward.x * lead,
      y: shipY + SHIP_NOSE.v * shipHeight + forward.y * lead,
    },
    focal: Math.max(width, height) * 0.55,
  };
}

/** Раскладка с полем зрения: шире поле — короче фокус, частицы быстрее уходят к краям. */
export function widenLayout(layout: ChaseLayout, fieldOfView: number): ChaseLayout {
  return { ...layout, focal: layout.focal / Math.max(fieldOfView, 0.1) };
}

/**
 * Длина хвоста пылинки на единицу глубины (px): полосы по скорости, звёзды тянутся в линии при
 * растяжении. Статичный кадр — точки.
 */
export function getDustStreak(speed: number, stretch: number, animated: boolean): number {
  return animated ? speed * DUST_STREAK + stretch * STAR_STRETCH : 0;
}

/**
 * Корабль на повороте: крен спрайта вокруг центра масс (градусы) и снос вбок (px) по угловой
 * скорости курса камеры (рад/с).
 */
export function getShipLean(turn: number, width: number): { roll: number; slide: number } {
  const limited = Math.max(-3, Math.min(3, turn));
  return {
    roll: Math.max(-SHIP_ROLL_LIMIT, Math.min(SHIP_ROLL_LIMIT, turn * SHIP_ROLL_PER_TURN)),
    slide: limited * width * SHIP_SLIDE_PER_TURN,
  };
}

/** Единичный вектор «вперёд» на картинке корабля: от середины сопел к носу. */
export function getShipForward(): ScreenPoint {
  const dx = (SHIP_NOSE.u - SHIP_TAIL.u) * SHIP_SPRITE_RATIO;
  const dy = SHIP_NOSE.v - SHIP_TAIL.v;
  const length = Math.hypot(dx, dy);
  return { x: dx / length, y: dy / length };
}

/** Частица на экране по перспективе от точки схода. */
export function projectItem(item: FieldItem, layout: ChaseLayout): ScreenPoint {
  return {
    x: layout.vanish.x + (item.x / item.z) * layout.focal,
    y: layout.vanish.y + (item.y / item.z) * layout.focal,
  };
}

/** Сдвиг панорамы неба по курсу: полный оборот — `turnWidth` пикселей. */
export function getSkyOffset(heading: number, turnWidth: number): number {
  const offset = (heading / (Math.PI * 2)) * turnWidth;
  return ((offset % turnWidth) + turnWidth) % turnWidth;
}

/** Системы карты полёта с позывными и высотой в кадре. */
export function buildChaseSystems(
  systems: readonly FlightSystem[],
  getName: (id: string) => string,
): ChaseSystem[] {
  return systems.map((system) => ({
    id: system.id,
    name: getName(system.id),
    position: system.position,
    lift: STATION_LIFTS[system.id] ?? 0,
  }));
}

/**
 * Станции впереди: пеленг от носа проецируется на горизонт кадра, размер растёт обратно
 * расстоянию. У самой станции пеленг сводится к нулю — она встаёт прямо по курсу. Дальние идут
 * первыми (рисуются раньше ближних).
 */
export function getStationViews(
  ship: ShipState,
  systems: readonly ChaseSystem[],
  layout: ChaseLayout,
  height: number,
): StationView[] {
  const forward = { x: Math.sin(ship.heading), y: -Math.cos(ship.heading) };
  const right = { x: Math.cos(ship.heading), y: Math.sin(ship.heading) };
  const views: StationView[] = [];
  for (const system of systems) {
    const dx = system.position.x - ship.position.x;
    const dy = system.position.y - ship.position.y;
    const distance = Math.hypot(dx, dy);
    let bearing = Math.atan2(dx * right.x + dy * right.y, dx * forward.x + dy * forward.y);
    if (distance < STATION_NEAR_DISTANCE) {
      bearing *= distance / STATION_NEAR_DISTANCE;
    }
    if (Math.abs(bearing) > STATION_VIEW_ANGLE) {
      continue;
    }
    const effective = Math.max(distance, STATION_NEAR_DISTANCE * 0.9);
    views.push({
      id: system.id,
      name: system.name,
      distance,
      x: layout.vanish.x + Math.tan(bearing) * layout.focal * 0.55,
      y: layout.vanish.y + system.lift * layout.focal * 0.25 * Math.min(1, 0.15 / effective),
      size: Math.min((height * 0.045) / effective, height * 1.1),
    });
  }
  return views.toSorted((first, second) => second.distance - first.distance);
}
