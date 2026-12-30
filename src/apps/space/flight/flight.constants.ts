import { SectorId } from '@modules/content';

import { FlightControl } from './flight.enums.ts';
import type { ShipState } from './flight.types.ts';

/**
 * Параметры свободного полёта (GDD §7). Единицы — доли карты и секунды; карта 0…1 по обеим осям.
 * Провалов нет: ни столкновений, ни топлива — граница мягко возвращает корабль.
 */

/** Старт — центр карты, нос вверх, корабль стоит. */
export const SHIP_START: Readonly<ShipState> = {
  position: { x: 0.5, y: 0.55 },
  velocity: { x: 0, y: 0 },
  heading: 0,
};

/**
 * Полёт от корабля (прототип v3, макет 10.D10): тяга разгоняет вдоль носа, тормоз гасит скорость,
 * без тяги корабль медленно останавливается сам. Скорости — доли карты в секунду, ускорения — в
 * секунду за секунду.
 */
export const SHIP_ACCELERATION = 0.25;
export const SHIP_BRAKE = 0.45;
export const SHIP_DRAG = 0.07;
export const SHIP_MAX_SPEED = 0.28;

/** Поворот носа (радиан в секунду); на месте корабль поворачивается вдвое медленнее. */
export const SHIP_TURN_RATE = 1.5;

/** Ниже этой скорости корабль считается стоящим: кадры не нужны. */
export const SHIP_REST_SPEED = 0.002;

/** Край карты: дальше корабль не улетает. */
export const MAP_BOUNDS = { min: 0.03, max: 0.97 } as const;

/** Шаг без анимации (reduced motion, клавиша или кнопка): вперёд-назад и поворот на 15°. */
export const SHIP_STEP = 0.04;
export const SHIP_TURN_STEP = Math.PI / 12;

/** Толчок кнопкой пульта с клавиатуры: прибавка или сброс скорости. */
export const SHIP_NUDGE_SPEED = 0.12;

/** Стыковка (Enter, «Стыковка»): как радиус сканера — к той системе, которую видно сканеру. */
export const DOCK_RADIUS = 0.08;

/** Автопилот «Проложить курс»: постоянная скорость. */
export const AUTOPILOT_SPEED = 0.35;

/** Самый длинный учитываемый кадр: после паузы вкладки корабль не прыгает. */
export const MAX_FRAME_SECONDS = 0.05;

/** Событие «Первый вылет» пишется с этим id (GDD §3). */
export const FLIGHT_EVENT_ID = 'ship';

/** Сканер (GDD §7): радиус захвата системы, ширина зоны глубокого космоса у края, перезарядка. */
export const SCAN_RADIUS = 0.08;
export const DEEP_SPACE_EDGE = 0.06;
export const SCAN_COOLDOWN_MS = 1000;

/** Система ECHO — сигнал на краю карты: скан рядом с ней — тот же глубокий космос. */
export const DEEP_SPACE_SYSTEM_ID: string = SectorId.ECHO;

/** Событие `scan` глубокого космоса пишется с этим id (GDD §3). */
export const DEEP_SPACE_SCAN_ID = 'deep-space';

/** Клавиши управления: стрелки и WASD (`KeyboardEvent.code` — не зависит от раскладки). */
export const CONTROL_KEYS: Readonly<Record<string, FlightControl>> = {
  ArrowUp: FlightControl.THRUST,
  ArrowDown: FlightControl.BRAKE,
  ArrowLeft: FlightControl.LEFT,
  ArrowRight: FlightControl.RIGHT,
  KeyW: FlightControl.THRUST,
  KeyS: FlightControl.BRAKE,
  KeyA: FlightControl.LEFT,
  KeyD: FlightControl.RIGHT,
};
