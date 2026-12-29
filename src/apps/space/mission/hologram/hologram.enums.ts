/** Закрытые наборы значений голограмм миссии (const-object enum, см. `../mission.enums.ts`). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** С какой стороны узла голограммы встаёт подпись метки слоя: слева или справа. */
export const LabelSide = {
  START: 'start',
  END: 'end',
} as const;
export type LabelSide = ValueOf<typeof LabelSide>;

/**
 * На чём держится голограмма: проектор под остриём (конус и свечение у точки посадки) или поле
 * рамки — у G-03 ядро висит в манипуляторах, конуса нет, светится поле вокруг центра картинки.
 */
export const HologramMount = {
  PROJECTOR: 'projector',
  FRAME: 'frame',
} as const;
export type HologramMount = ValueOf<typeof HologramMount>;
