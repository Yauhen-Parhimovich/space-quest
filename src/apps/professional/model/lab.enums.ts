/** Закрытые наборы значений каталога лаборатории (const-object enum, `erasableSyntaxOnly`). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/**
 * Статус записи: `demo` — песочница работает. Запланированные эксперименты публично не
 * показываются (`getPublishedLabs`), поэтому в каталоге других статусов нет.
 */
export const LabEntryStatus = { DEMO: 'demo' } as const;
export type LabEntryStatus = ValueOf<typeof LabEntryStatus>;
