import {
  AUTOPILOT_SPEED,
  BOUNDARY_PULL,
  DEEP_SPACE_EDGE,
  DEEP_SPACE_SCAN_ID,
  DEEP_SPACE_SYSTEM_ID,
  DIRECTION_KEYS,
  DIRECTION_VECTORS,
  MAP_BOUNDS,
  SCAN_RADIUS,
  SHIP_ACCELERATION,
  SHIP_DAMPING,
  SHIP_MAX_SPEED,
  SHIP_NUDGE_SPEED,
  SHIP_REST_SPEED,
  SHIP_STEP,
} from './flight.constants.ts';
import { FlightState, ScanTargetKind } from './flight.enums.ts';
import type { FlightDirection } from './flight.enums.ts';
import type {
  AutopilotStep,
  FlightSystem,
  FlightVector,
  ScanTarget,
  ShipState,
} from './flight.types.ts';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function getLength(vector: FlightVector): number {
  return Math.hypot(vector.x, vector.y);
}

/** Курс по направлению движения: 0 — вверх (−y), по часовой стрелке. Нулевой вектор — прежний. */
export function getHeading(direction: FlightVector, fallback: number): number {
  return getLength(direction) < Number.EPSILON ? fallback : Math.atan2(direction.x, -direction.y);
}

export function getDirectionByKey(code: string): FlightDirection | undefined {
  return DIRECTION_KEYS[code];
}

/** Тяга по нажатым направлениям: единичный вектор (диагональ не быстрее), без нажатий — ноль. */
export function getThrust(directions: Iterable<FlightDirection>): FlightVector {
  let x = 0;
  let y = 0;
  for (const direction of new Set(directions)) {
    x += DIRECTION_VECTORS[direction].x;
    y += DIRECTION_VECTORS[direction].y;
  }
  const length = Math.hypot(x, y);
  return length < Number.EPSILON ? { x: 0, y: 0 } : { x: x / length, y: y / length };
}

/** Возврат за мягкую границу: сила растёт с глубиной выхода, внутри карты её нет. */
function getBoundaryPull(value: number): number {
  if (value < MAP_BOUNDS.min) {
    return (MAP_BOUNDS.min - value) * BOUNDARY_PULL;
  }
  if (value > MAP_BOUNDS.max) {
    return (MAP_BOUNDS.max - value) * BOUNDARY_PULL;
  }
  return 0;
}

/**
 * Кадр полёта с инерцией: тяга разгоняет, скорость затухает, граница возвращает, скорость
 * ограничена. Корабль поворачивается по движению.
 */
export function stepShip(ship: ShipState, thrust: FlightVector, seconds: number): ShipState {
  const damping = Math.exp(-SHIP_DAMPING * seconds);
  let vx =
    (ship.velocity.x +
      (thrust.x * SHIP_ACCELERATION + getBoundaryPull(ship.position.x)) * seconds) *
    damping;
  let vy =
    (ship.velocity.y +
      (thrust.y * SHIP_ACCELERATION + getBoundaryPull(ship.position.y)) * seconds) *
    damping;
  const speed = Math.hypot(vx, vy);
  if (speed > SHIP_MAX_SPEED) {
    vx = (vx / speed) * SHIP_MAX_SPEED;
    vy = (vy / speed) * SHIP_MAX_SPEED;
  }
  if (speed < SHIP_REST_SPEED && getLength(thrust) < Number.EPSILON) {
    vx = 0;
    vy = 0;
  }
  const velocity = { x: vx, y: vy };
  return {
    position: { x: ship.position.x + vx * seconds, y: ship.position.y + vy * seconds },
    velocity,
    heading: getHeading(velocity, ship.heading),
  };
}

/** Корабль стоит и не возвращается от границы — кадры можно не считать. */
export function checkShipAtRest(ship: ShipState): boolean {
  const inside =
    ship.position.x >= MAP_BOUNDS.min &&
    ship.position.x <= MAP_BOUNDS.max &&
    ship.position.y >= MAP_BOUNDS.min &&
    ship.position.y <= MAP_BOUNDS.max;
  return inside && getLength(ship.velocity) < SHIP_REST_SPEED;
}

/** Состояние полёта: курс автопилота важнее прибытия, движение по инерции — ручной полёт. */
export function getFlightState(
  ship: ShipState,
  courseId?: string,
  arrivedId?: string,
): FlightState {
  if (courseId !== undefined) {
    return FlightState.AUTOPILOT;
  }
  if (arrivedId !== undefined) {
    return FlightState.ARRIVED;
  }
  return checkShipAtRest(ship) ? FlightState.IDLE : FlightState.MANUAL;
}

/** Шаг без анимации (reduced motion): сдвиг на `SHIP_STEP` внутри границ, без инерции. */
export function moveShipByStep(ship: ShipState, direction: FlightDirection): ShipState {
  const vector = DIRECTION_VECTORS[direction];
  return {
    position: {
      x: clamp(ship.position.x + vector.x * SHIP_STEP, MAP_BOUNDS.min, MAP_BOUNDS.max),
      y: clamp(ship.position.y + vector.y * SHIP_STEP, MAP_BOUNDS.min, MAP_BOUNDS.max),
    },
    velocity: { x: 0, y: 0 },
    heading: getHeading(vector, ship.heading),
  };
}

/** Толчок кнопкой крестика: добавляет скорость в направлении, дальше работает инерция. */
export function nudgeShip(ship: ShipState, direction: FlightDirection): ShipState {
  const vector = DIRECTION_VECTORS[direction];
  const velocity = {
    x: ship.velocity.x + vector.x * SHIP_NUDGE_SPEED,
    y: ship.velocity.y + vector.y * SHIP_NUDGE_SPEED,
  };
  return { ...ship, velocity, heading: getHeading(velocity, ship.heading) };
}

/** Автопилот: ровно к цели с постоянной скоростью; последний кадр ставит корабль в точку. */
export function stepAutopilot(
  ship: ShipState,
  target: FlightVector,
  seconds: number,
): AutopilotStep {
  const delta = { x: target.x - ship.position.x, y: target.y - ship.position.y };
  const distance = getLength(delta);
  const travel = AUTOPILOT_SPEED * seconds;
  const heading = getHeading(delta, ship.heading);
  if (distance <= travel) {
    return {
      ship: { position: { ...target }, velocity: { x: 0, y: 0 }, heading },
      arrived: true,
    };
  }
  const ratio = travel / distance;
  return {
    ship: {
      position: { x: ship.position.x + delta.x * ratio, y: ship.position.y + delta.y * ratio },
      velocity: { x: 0, y: 0 },
      heading,
    },
    arrived: false,
  };
}

/** Мгновенный перелёт по курсу (reduced motion): корабль сразу у системы. */
export function jumpToSystem(ship: ShipState, target: FlightVector): ShipState {
  return stepAutopilot(ship, target, Number.POSITIVE_INFINITY).ship;
}

/** Ближайшая к кораблю система — для возврата на карту; пустой список — `undefined`. */
export function getNearestSystem(
  position: FlightVector,
  systems: readonly FlightSystem[],
): string | undefined {
  let nearest: string | undefined;
  let best = Number.POSITIVE_INFINITY;
  for (const system of systems) {
    const distance = Math.hypot(system.position.x - position.x, system.position.y - position.y);
    if (distance < best) {
      best = distance;
      nearest = system.id;
    }
  }
  return nearest;
}

/** Корабль у края карты — в зоне глубокого космоса (GDD §6–7). */
function checkDeepSpace(position: FlightVector): boolean {
  const edge = Math.min(position.x, position.y, 1 - position.x, 1 - position.y);
  return edge <= DEEP_SPACE_EDGE;
}

/**
 * Цель скана: ближайшая система в радиусе захвата, иначе глубокий космос у края карты, иначе
 * пусто. Система ECHO сама лежит на краю и сканируется как глубокий космос.
 */
export function getScanTarget(
  position: FlightVector,
  systems: readonly FlightSystem[],
): ScanTarget {
  const nearest = getNearestSystem(position, systems);
  const system = systems.find((item) => item.id === nearest);
  const inRange =
    system !== undefined &&
    Math.hypot(system.position.x - position.x, system.position.y - position.y) <= SCAN_RADIUS;
  if (inRange && system.id !== DEEP_SPACE_SYSTEM_ID) {
    return { kind: ScanTargetKind.SYSTEM, id: system.id };
  }
  if (inRange || checkDeepSpace(position)) {
    return { kind: ScanTargetKind.DEEP_SPACE };
  }
  return { kind: ScanTargetKind.NONE };
}

/** id события `scan` для находки; пустой скан события не пишет. */
export function getScanEventId(target: ScanTarget): string | undefined {
  if (target.kind === ScanTargetKind.SYSTEM) {
    return target.id;
  }
  return target.kind === ScanTargetKind.DEEP_SPACE ? DEEP_SPACE_SCAN_ID : undefined;
}
