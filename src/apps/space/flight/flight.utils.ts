import {
  AUTOPILOT_SPEED,
  CONTROL_KEYS,
  DEEP_SPACE_EDGE,
  DEEP_SPACE_SCAN_ID,
  DEEP_SPACE_SYSTEM_ID,
  DOCK_RADIUS,
  MAP_BOUNDS,
  SCAN_RADIUS,
  SHIP_ACCELERATION,
  SHIP_BRAKE,
  SHIP_DRAG,
  SHIP_MAX_SPEED,
  SHIP_NUDGE_SPEED,
  SHIP_REST_SPEED,
  SHIP_STEP,
  SHIP_TURN_RATE,
  SHIP_TURN_STEP,
} from './flight.constants.ts';
import { FlightControl, FlightState, ScanTargetKind } from './flight.enums.ts';
import type {
  AutopilotStep,
  FlightSystem,
  FlightVector,
  PilotInput,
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

/** Угол в пределах −π…π: курс не копит обороты. */
function wrapAngle(angle: number): number {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

/** Единичный вектор носа: курс 0 — вверх (−y). */
function getForward(heading: number): FlightVector {
  return { x: Math.sin(heading), y: -Math.cos(heading) };
}

function clampToMap(position: FlightVector): FlightVector {
  return {
    x: clamp(position.x, MAP_BOUNDS.min, MAP_BOUNDS.max),
    y: clamp(position.y, MAP_BOUNDS.min, MAP_BOUNDS.max),
  };
}

/** Корабль с курсом и скоростью вдоль носа: скорость всегда направлена туда, куда смотрит нос. */
function buildShip(position: FlightVector, heading: number, speed: number): ShipState {
  const forward = getForward(heading);
  // Стоящий корабль — ровно ноль, без «−0» от синуса курса.
  const velocity = speed === 0 ? { x: 0, y: 0 } : { x: forward.x * speed, y: forward.y * speed };
  return { position, velocity, heading: wrapAngle(heading) };
}

export function getControlByKey(code: string): FlightControl | undefined {
  return CONTROL_KEYS[code];
}

/** Ввод пилота по зажатым органам управления: встречные повороты гасят друг друга. */
export function getPilotInput(controls: Iterable<FlightControl>): PilotInput {
  const held = new Set(controls);
  const right = held.has(FlightControl.RIGHT) ? 1 : 0;
  const left = held.has(FlightControl.LEFT) ? 1 : 0;
  return {
    turn: right - left,
    thrust: held.has(FlightControl.THRUST),
    brake: held.has(FlightControl.BRAKE),
  };
}

/**
 * Кадр полёта от корабля (прототип v3): поворот носа (на месте — медленнее), тяга разгоняет вдоль
 * носа, тормоз гасит скорость, без тяги корабль понемногу останавливается. Задний ход не нужен:
 * развернуться быстрее. Край карты держит корабль.
 */
export function stepShip(ship: ShipState, input: PilotInput, seconds: number): ShipState {
  const speed = getLength(ship.velocity);
  const agility = 0.45 + 0.55 * Math.min(1, (speed / SHIP_MAX_SPEED) * 3 + 0.3);
  const heading = ship.heading + input.turn * SHIP_TURN_RATE * agility * seconds;
  const acceleration =
    (input.thrust ? SHIP_ACCELERATION : -SHIP_DRAG) - (input.brake ? SHIP_BRAKE : 0);
  let nextSpeed = clamp(speed + acceleration * seconds, 0, SHIP_MAX_SPEED);
  if (nextSpeed < SHIP_REST_SPEED && !input.thrust) {
    nextSpeed = 0;
  }
  const forward = getForward(heading);
  const position = clampToMap({
    x: ship.position.x + forward.x * nextSpeed * seconds,
    y: ship.position.y + forward.y * nextSpeed * seconds,
  });
  return buildShip(position, heading, nextSpeed);
}

/** Корабль стоит — кадры можно не считать. */
export function checkShipAtRest(ship: ShipState): boolean {
  return getLength(ship.velocity) < SHIP_REST_SPEED;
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

/** Поворот на шаг: влево — против часовой стрелки. */
function getTurnStep(control: FlightControl): number {
  if (control === FlightControl.LEFT) {
    return -SHIP_TURN_STEP;
  }
  return control === FlightControl.RIGHT ? SHIP_TURN_STEP : 0;
}

/**
 * Шаг без анимации (reduced motion): поворот на 15° или сдвиг на `SHIP_STEP` вперёд, тормоз — шаг
 * назад, чтобы кнопка не была мёртвой у стоящего корабля. Без инерции, внутри карты.
 */
export function moveShipByStep(ship: ShipState, control: FlightControl): ShipState {
  const heading = ship.heading + getTurnStep(control);
  const forward = getForward(heading);
  let distance = 0;
  if (control === FlightControl.THRUST) {
    distance = SHIP_STEP;
  } else if (control === FlightControl.BRAKE) {
    distance = -SHIP_STEP;
  }
  const position = clampToMap({
    x: ship.position.x + forward.x * distance,
    y: ship.position.y + forward.y * distance,
  });
  return buildShip(position, heading, 0);
}

/** Толчок кнопкой пульта с клавиатуры: поворот на шаг, прибавка или сброс скорости; дальше — инерция. */
export function nudgeShip(ship: ShipState, control: FlightControl): ShipState {
  const speed = getLength(ship.velocity);
  let nextSpeed = speed;
  if (control === FlightControl.THRUST) {
    nextSpeed = Math.min(SHIP_MAX_SPEED, speed + SHIP_NUDGE_SPEED);
  } else if (control === FlightControl.BRAKE) {
    nextSpeed = Math.max(0, speed - SHIP_NUDGE_SPEED);
  }
  return buildShip(ship.position, ship.heading + getTurnStep(control), nextSpeed);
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

/** Система, с которой можно состыковаться: ближайшая в радиусе стыковки, иначе `undefined`. */
export function getDockTarget(
  position: FlightVector,
  systems: readonly FlightSystem[],
): string | undefined {
  const nearest = getNearestSystem(position, systems);
  const system = systems.find((item) => item.id === nearest);
  if (system === undefined) {
    return undefined;
  }
  const distance = Math.hypot(system.position.x - position.x, system.position.y - position.y);
  return distance <= DOCK_RADIUS ? system.id : undefined;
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
