/**
 * Закрытые наборы значений живого фона в виде const-object enum (`erasableSyntaxOnly` запрещает
 * TypeScript `enum`).
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/**
 * Как оживлять нарисованный фон (9.R16): `full` — планы со сдвигом и живые детали, `lite` — только
 * детали, без параллакса и пыли, слои не грузятся; `off` — статичная картинка (2D, reduced motion).
 */
export const LiveMode = {
  FULL: 'full',
  LITE: 'lite',
  OFF: 'off',
} as const;
export type LiveMode = ValueOf<typeof LiveMode>;
