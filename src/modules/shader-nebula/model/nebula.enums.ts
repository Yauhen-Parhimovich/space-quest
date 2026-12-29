/** Закрытые наборы значений туманности (const-object enum, `erasableSyntaxOnly`). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Именованные настройки шейдера. */
export const NebulaFixture = {
  CALM: 'calm',
  STORM: 'storm',
  EMBER: 'ember',
  STILL: 'still',
} as const;
export type NebulaFixture = ValueOf<typeof NebulaFixture>;
