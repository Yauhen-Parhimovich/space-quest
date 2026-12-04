/** Закрытые наборы значений косметики Space (const-object enum, см. `../model/space.enums.ts`). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/**
 * Окраски корпуса корабля (GDD §5). ID хранится в прогрессе: переименовать окраску можно только
 * в текстах; убранная окраска у посетителя заменится базовой.
 */
export const ShipPaint = {
  BASE: 'base',
  BRASS: 'brass',
  IVORY: 'ivory',
  GOLD: 'gold',
} as const;
export type ShipPaint = ValueOf<typeof ShipPaint>;
