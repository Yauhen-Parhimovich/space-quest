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
