import type { ComputedRef, ShallowRef } from 'vue';

import type { SceneShip } from '@modules/renderer';

import type { FlightDirection } from './flight.enums.ts';

/** Вектор в нормализованных координатах карты: x вправо, y вниз, как у сцены. */
export type FlightVector = { x: number; y: number };

/** Состояние корабля; `heading` — курс в радианах, 0 — вверх, по часовой стрелке. */
export type ShipState = {
  position: FlightVector;
  velocity: FlightVector;
  heading: number;
};

/** Система, к которой можно проложить курс. */
export type FlightSystem = { id: string; position: FlightVector };

/** Шаг автопилота: новое состояние и долетел ли корабль. */
export type AutopilotStep = { ship: ShipState; arrived: boolean };

/** Параметры `useShipFlight`: системы карты и reduced motion устройства. */
export type ShipFlightOptions = {
  systems: () => readonly FlightSystem[];
  reducedMotion: boolean;
  /** Escape: вернуться на карту. */
  onExit: () => void;
};

export type ShipFlight = {
  ship: ShallowRef<ShipState>;
  sceneShip: ComputedRef<SceneShip>;
  /** Система, к которой летит автопилот. */
  courseId: ShallowRef<string | undefined>;
  /** Система, у которой автопилот остановился; сбрасывается ручным управлением. */
  arrivedId: ShallowRef<string | undefined>;
  nearestId: ComputedRef<string | undefined>;
  press: (direction: FlightDirection) => void;
  release: (direction: FlightDirection) => void;
  nudge: (direction: FlightDirection) => void;
  setCourse: (id: string) => void;
};
