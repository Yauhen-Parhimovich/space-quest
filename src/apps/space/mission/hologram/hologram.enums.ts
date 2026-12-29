/** Закрытые наборы значений голограмм миссии (const-object enum, см. `../mission.enums.ts`). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** С какой стороны узла голограммы встаёт подпись метки слоя: слева или справа. */
export const LabelSide = {
  START: 'start',
  END: 'end',
} as const;
export type LabelSide = ValueOf<typeof LabelSide>;
