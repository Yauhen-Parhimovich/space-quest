/** Закрытые наборы значений звука Space (const-object enum, см. `space.enums.ts`). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Звуковые сигналы игры (GDD §8): банк отвечает за то, как звучит каждый. */
export const SoundCue = {
  /** Выбор системы на карте. */
  SELECT: 'select',
  /** Проложен курс в свободном полёте. */
  FLIGHT_START: 'flight-start',
  /** Корабль прибыл к системе. */
  FLIGHT_END: 'flight-end',
  SCAN: 'scan',
  /** Открыто достижение. */
  MILESTONE: 'milestone',
  ECHO_FRAGMENT: 'echo-fragment',
} as const;
export type SoundCue = ValueOf<typeof SoundCue>;

/** Раздельная громкость: короткие сигналы и фоновый эмбиент. */
export const SoundChannel = {
  FX: 'fx',
  MUSIC: 'music',
} as const;
export type SoundChannel = ValueOf<typeof SoundChannel>;
