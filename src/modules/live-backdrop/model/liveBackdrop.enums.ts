/**
 * Закрытые наборы значений живого фона в виде const-object enum (`erasableSyntaxOnly` запрещает
 * TypeScript `enum`).
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/**
 * Как оживлять нарисованный фон (9.R16): `full` — живые детали по маске планов и пыль, `lite` —
 * детали без маски и пыли; `off` — статичная картинка (2D, reduced motion).
 */
export const LiveMode = {
  FULL: 'full',
  LITE: 'lite',
  OFF: 'off',
} as const;
export type LiveMode = ValueOf<typeof LiveMode>;
