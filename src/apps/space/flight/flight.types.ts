import type { ComputedRef, ShallowRef } from 'vue';

import type { FlightControl, FlightState, ScanTargetKind } from './flight.enums.ts';

/** Вектор в нормализованных координатах карты: x вправо, y вниз, как у сцены. */
export type FlightVector = { x: number; y: number };

/** Состояние корабля; `heading` — курс в радианах, 0 — вверх, по часовой стрелке. */
export type ShipState = {
  position: FlightVector;
  velocity: FlightVector;
  heading: number;
};

/** Ввод пилота за кадр: поворот −1…1 (минус — влево), тяга и тормоз. */
export type PilotInput = { turn: number; thrust: boolean; brake: boolean };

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
  /** Пробел: сканировать. */
  onScan: () => void;
  /** Enter или «Стыковка» у системы: открыть её экран. */
  onDock: (id: string) => void;
};

/** Результат скана: система с id, глубокий космос или пусто. */
export type ScanTarget =
  | { kind: typeof ScanTargetKind.SYSTEM; id: string }
  | { kind: typeof ScanTargetKind.DEEP_SPACE }
  | { kind: typeof ScanTargetKind.NONE };

/** Параметры `useShipScan`: где корабль, какие системы на карте и что делать с находкой. */
export type ShipScanOptions = {
  position: () => FlightVector;
  systems: () => readonly FlightSystem[];
  /** Находка с id события `scan`; пустой скан сюда не попадает. */
  onFound: (eventId: string, target: ScanTarget) => void;
};

export type ShipScan = {
  /** Последний скан; до первого — `undefined`. */
  reading: ShallowRef<ScanTarget | undefined>;
  /** Сканер перезаряжается: нажатия игнорируются. */
  charging: ShallowRef<boolean>;
  scan: () => void;
};

export type ShipFlight = {
  ship: ShallowRef<ShipState>;
  /** Система, к которой летит автопилот. */
  courseId: ShallowRef<string | undefined>;
  /** Система, у которой автопилот остановился; сбрасывается ручным управлением. */
  arrivedId: ShallowRef<string | undefined>;
  nearestId: ComputedRef<string | undefined>;
  /** Система в радиусе стыковки; дальше — `undefined`. */
  dockId: ComputedRef<string | undefined>;
  /** Состояние полёта для `data-flight`. */
  state: ComputedRef<FlightState>;
  press: (control: FlightControl) => void;
  release: (control: FlightControl) => void;
  nudge: (control: FlightControl) => void;
  setCourse: (id: string) => void;
  /** Стыковка с системой рядом; если рядом нет — ничего. */
  dock: () => void;
};
