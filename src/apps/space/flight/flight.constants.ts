import { SectorId } from '@modules/content';

import { FlightDirection } from './flight.enums.ts';
import type { FlightVector, ShipState } from './flight.types.ts';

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

/** Разгон тягой, затухание скорости (доля в секунду, экспоненциально) и предел скорости. */
export const SHIP_ACCELERATION = 1.1;
export const SHIP_DAMPING = 2.2;
export const SHIP_MAX_SPEED = 0.4;

/** Ниже этой скорости корабль считается стоящим: курс не меняется, кадры не нужны. */
export const SHIP_REST_SPEED = 0.002;

/** Мягкая граница: за её пределами корабль тянет обратно с этой жёсткостью. */
export const MAP_BOUNDS = { min: 0.03, max: 0.97 } as const;
export const BOUNDARY_PULL = 8;

/** Шаг без анимации (reduced motion, клавиша или кнопка) и толчок кнопки крестика. */
export const SHIP_STEP = 0.04;
export const SHIP_NUDGE_SPEED = 0.12;

/** Автопилот «Проложить курс»: постоянная скорость. */
export const AUTOPILOT_SPEED = 0.35;

/** Самый длинный учитываемый кадр: после паузы вкладки корабль не прыгает. */
export const MAX_FRAME_SECONDS = 0.05;

/** Высота корабля над плоскостью карты в 3D — над всеми системами. */
export const SHIP_DEPTH = 0.4;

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

/** Единичные векторы направлений тяги. */
export const DIRECTION_VECTORS: Readonly<Record<FlightDirection, FlightVector>> = {
  [FlightDirection.UP]: { x: 0, y: -1 },
  [FlightDirection.DOWN]: { x: 0, y: 1 },
  [FlightDirection.LEFT]: { x: -1, y: 0 },
  [FlightDirection.RIGHT]: { x: 1, y: 0 },
};

/** Клавиши управления: стрелки и WASD (`KeyboardEvent.code` — не зависит от раскладки). */
export const DIRECTION_KEYS: Readonly<Record<string, FlightDirection>> = {
  ArrowUp: FlightDirection.UP,
  ArrowDown: FlightDirection.DOWN,
  ArrowLeft: FlightDirection.LEFT,
  ArrowRight: FlightDirection.RIGHT,
  KeyW: FlightDirection.UP,
  KeyS: FlightDirection.DOWN,
  KeyA: FlightDirection.LEFT,
  KeyD: FlightDirection.RIGHT,
};
