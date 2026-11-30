/** Закрытые наборы значений схемы архитектуры (const-object enum). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Узлы схемы: приложения, модули и общий UI репозитория. */
export const ArchNodeId = {
  PROFESSIONAL: 'professional',
  SPACE: 'space',
  PROGRESS: 'progress',
  CONTENT: 'content',
  LABS: 'labs',
  RENDERER: 'renderer',
  RENDERER_THREE: 'renderer-three',
  UI: 'ui',
} as const;
export type ArchNodeId = ValueOf<typeof ArchNodeId>;

/** Слой схемы сверху вниз: приложения зависят от модулей, модули — от общего UI. */
export const ArchLayer = {
  APP: 'app',
  MODULE: 'module',
  SHARED: 'shared',
} as const;
export type ArchLayer = ValueOf<typeof ArchLayer>;

/** Состояние узла: уже в коде или запланирован следующими этапами. */
export const ArchStatus = {
  LIVE: 'live',
  PLANNED: 'planned',
} as const;
export type ArchStatus = ValueOf<typeof ArchStatus>;
