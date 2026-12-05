/**
 * Закрытые наборы значений 3D-реализации в виде const-object enum (`erasableSyntaxOnly`
 * запрещает TypeScript `enum`).
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/**
 * Процедурный узор слоя тела: три поверхности планеты (`BodySurface` контракта), ровный тон
 * (планета без узора), облака и кольца. Каждому узору — своя ветка шейдера (`SURFACE_<PATTERN>`).
 */
export const SurfacePattern = {
  PLAIN: 'plain',
  TERRESTRIAL: 'terrestrial',
  GAS: 'gas',
  BARREN: 'barren',
  CLOUDS: 'clouds',
  RINGS: 'rings',
} as const;
export type SurfacePattern = ValueOf<typeof SurfacePattern>;
