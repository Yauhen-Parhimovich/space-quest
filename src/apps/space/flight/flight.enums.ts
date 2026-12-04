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
