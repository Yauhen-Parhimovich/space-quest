/** Закрытые наборы значений сцены (const-object enum). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/**
 * Уведомления о состоянии сцены (9.D3): фон не загрузился — с одной попыткой «Повторить».
 * Уведомления «WebGL недоступен» нет: после 9.R12 сцены рисуются без WebGL.
 */
export const SceneNotice = {
  BACKDROP_FAILED: 'backdrop-failed',
} as const;
export type SceneNotice = ValueOf<typeof SceneNotice>;
