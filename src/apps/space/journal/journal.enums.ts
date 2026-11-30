/** Закрытые наборы значений журнала исследователя (const-object enum). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Ранги исследователя; названия рабочие — финальные задаёт GDD (этап 7). */
export const ExplorerRank = {
  I: 'explorer-1',
  II: 'explorer-2',
  III: 'explorer-3',
  ARCHITECT: 'architect',
} as const;
export type ExplorerRank = ValueOf<typeof ExplorerRank>;

/** Одноразовые вехи журнала. */
export const MilestoneId = {
  FIRST_CONTACT: 'first-contact',
  ENGINEERING_EYE: 'engineering-eye',
  EXPERIMENTER: 'experimenter',
  EXPLORER: 'explorer',
  SCANNER: 'scanner',
  ECHO_IN_VOID: 'echo-in-void',
} as const;
export type MilestoneId = ValueOf<typeof MilestoneId>;
