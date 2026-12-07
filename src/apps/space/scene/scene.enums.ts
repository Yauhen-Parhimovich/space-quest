/** Закрытые наборы значений сцены (const-object enum). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/**
 * Уведомления о состоянии сцены (9.D3): фон не загрузился — с одной попыткой «Повторить»;
 * WebGL недоступен — сцена ушла в 2D.
 */
export const SceneNotice = {
  BACKDROP_FAILED: 'backdrop-failed',
  WEBGL_UNAVAILABLE: 'webgl-unavailable',
} as const;
export type SceneNotice = ValueOf<typeof SceneNotice>;
