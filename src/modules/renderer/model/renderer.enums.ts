/**
 * Закрытые наборы значений renderer в виде const-object enum (`erasableSyntaxOnly` запрещает
 * TypeScript `enum`). Каждый enum — и значение (`RenderMode.FLAT`), и union-тип.
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Режим отрисовки сцены (IA §4: 3D → lite → 2D без изменения остальной логики). */
export const RenderMode = {
  FULL: '3d',
  LITE: 'lite',
  FLAT: '2d',
} as const;
export type RenderMode = ValueOf<typeof RenderMode>;

/** Выбор пользователя: автоматически по возможностям устройства или конкретный режим. */
export const RenderPreference = {
  AUTO: 'auto',
  FULL: '3d',
  LITE: 'lite',
  FLAT: '2d',
} as const;
export type RenderPreference = ValueOf<typeof RenderPreference>;

/** Пресет качества: реализация сама решает, что он значит (тени, частицы, разрешение). */
export const QualityPreset = {
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
} as const;
export type QualityPreset = ValueOf<typeof QualityPreset>;

/** Что показывает сцена — соответствует экранам Space (IA §3). */
export const SceneKind = {
  GALAXY: 'galaxy',
  SECTOR: 'sector',
  STATION: 'station',
} as const;
export type SceneKind = ValueOf<typeof SceneKind>;

/**
 * Ракурс общего плана: `overview` — с наклоном (карта), `top` — строго сверху (свободный полёт,
 * GDD §7). 2D рисует оба одинаково.
 */
export const SceneView = {
  OVERVIEW: 'overview',
  TOP: 'top',
} as const;
export type SceneView = ValueOf<typeof SceneView>;

/** Вид выбираемого объекта сцены; `id` объекта — смысловой ID из контента. */
export const SceneNodeKind = {
  SECTOR: 'sector',
  MISSION: 'mission',
  STATION: 'station',
} as const;
export type SceneNodeKind = ValueOf<typeof SceneNodeKind>;

/** `flight` — анимированный перелёт камеры, `cut` — мгновенная смена (reduced motion, 2D). */
export const CameraTransition = {
  FLIGHT: 'flight',
  CUT: 'cut',
} as const;
export type CameraTransition = ValueOf<typeof CameraTransition>;

/** Причина ошибки отрисовки; любая из них ведёт к fallback на 2D, контент не теряется. */
export const RenderErrorCode = {
  UNSUPPORTED: 'unsupported',
  CONTEXT_LOST: 'context_lost',
  LOAD_FAILED: 'load_failed',
  UNKNOWN: 'unknown',
} as const;
export type RenderErrorCode = ValueOf<typeof RenderErrorCode>;

/**
 * Характер поверхности центрального тела: `terrestrial` — материки и океаны, `gas` — полосы
 * газового гиганта, `barren` — голый камень с кратерами. 2D его не использует.
 */
export const BodySurface = {
  TERRESTRIAL: 'terrestrial',
  GAS: 'gas',
  BARREN: 'barren',
} as const;
export type BodySurface = ValueOf<typeof BodySurface>;

/**
 * Вид объекта сцены вместо стандартного шара: `moon` — луна с реальной картой поверхности,
 * `asteroid` — бесформенная глыба камня, `signal` — источник сигнала (тёмное ядро в кольцах
 * волн). Что каким рисовать, решает приложение; 2D его не использует.
 */
export const NodeShape = {
  MOON: 'moon',
  ASTEROID: 'asteroid',
  SIGNAL: 'signal',
} as const;
export type NodeShape = ValueOf<typeof NodeShape>;
