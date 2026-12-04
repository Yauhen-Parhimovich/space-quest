/** Закрытые наборы значений свободного полёта (const-object enum, см. `space.enums.ts`). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Направление тяги: клавиши и экранный крестик. */
export const FlightDirection = {
  UP: 'up',
  DOWN: 'down',
  LEFT: 'left',
  RIGHT: 'right',
} as const;
export type FlightDirection = ValueOf<typeof FlightDirection>;

/** Что нашёл сканер: систему рядом, глубокий космос у края карты (зона ECHO) или ничего. */
export const ScanTargetKind = {
  SYSTEM: 'system',
  DEEP_SPACE: 'deep-space',
  NONE: 'none',
} as const;
export type ScanTargetKind = ValueOf<typeof ScanTargetKind>;
