/** Закрытые наборы значений свободного полёта (const-object enum, см. `space.enums.ts`). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Органы управления от корабля (макет 10.D10): тяга, тормоз и поворот носа влево/вправо. */
export const FlightControl = {
  THRUST: 'thrust',
  BRAKE: 'brake',
  LEFT: 'left',
  RIGHT: 'right',
} as const;
export type FlightControl = ValueOf<typeof FlightControl>;

/** Что нашёл сканер: систему рядом, глубокий космос у края карты (зона ECHO) или ничего. */
export const ScanTargetKind = {
  SYSTEM: 'system',
  DEEP_SPACE: 'deep-space',
  NONE: 'none',
} as const;
export type ScanTargetKind = ValueOf<typeof ScanTargetKind>;

/** Состояние полёта для экрана и e2e (`data-flight`): стоит, летит вручную, ведёт автопилот, прибыл. */
export const FlightState = {
  IDLE: 'idle',
  MANUAL: 'manual',
  AUTOPILOT: 'autopilot',
  ARRIVED: 'arrived',
} as const;
export type FlightState = ValueOf<typeof FlightState>;
