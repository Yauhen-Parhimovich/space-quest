/** Закрытые наборы значений миссии (const-object enum, см. `../model/space.enums.ts`). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/**
 * Слой миссии (макет 1:49): сводка, инженерная глубина, исследование и необязательный челлендж.
 * Порядок — порядок меток на пультах лаборатории и чипов в ряду слоёв.
 */
export const MissionLayer = {
  BRIEF: 'brief',
  ENGINEERING: 'engineering',
  EXPLORE: 'explore',
  CHALLENGE: 'challenge',
} as const;
export type MissionLayer = ValueOf<typeof MissionLayer>;

/** Элемент SVG фигуры голо-ядра. */
export const CoreTag = {
  PATH: 'path',
  CIRCLE: 'circle',
  ELLIPSE: 'ellipse',
  RECT: 'rect',
  LINE: 'line',
  POLYGON: 'polygon',
} as const;
export type CoreTag = ValueOf<typeof CoreTag>;

/**
 * Тон фигуры (доска 23:390): циан — структура, оранжевый — правила, источник, «старое»;
 * свет — импульсы и огоньки.
 */
export const CoreTone = {
  STRUCTURE: 'structure',
  RULE: 'rule',
  LIGHT: 'light',
} as const;
export type CoreTone = ValueOf<typeof CoreTone>;

/** Оформление фигуры поверх тона. */
export const CoreStyle = {
  /** Заливка полупрозрачным тоном вместо пустой фигуры. */
  FILLED: 'filled',
  /** Сплошная заливка тоном: узлы, огоньки. */
  SOLID: 'solid',
  /** Пунктир: недоделанное, условное, планируемое. */
  DASHED: 'dashed',
  /** Точечный пунктир: потоки и пути. */
  DOTTED: 'dotted',
  /** Свечение. */
  GLOW: 'glow',
  /** Толстая линия: текущее, выбранное. */
  THICK: 'thick',
  /** Приглушённая фигура: задняя сторона, прошлое. */
  DIM: 'dim',
  /** Короткий штрих, бегущий по пути с `pathLength="1"` (смещение — `stroke-dashoffset`). */
  PULSE: 'pulse',
} as const;
export type CoreStyle = ValueOf<typeof CoreStyle>;
