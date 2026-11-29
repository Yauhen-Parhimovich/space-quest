/** Закрытые наборы значений прогресса Universe (const-object enum, см. `universe.enums.ts`). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Осмысленные события прогресса по IA §6: повторы и скролл не засчитываются. */
export const ProgressEventType = {
  SECTOR_VISIT: 'sector_visit',
  CASE_INSPECTED: 'case_inspected',
  LAB_EXPERIMENT: 'lab_experiment',
  SCAN: 'scan',
  SECRET_FOUND: 'secret_found',
} as const;
export type ProgressEventType = ValueOf<typeof ProgressEventType>;
