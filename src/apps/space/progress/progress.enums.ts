/** Закрытые наборы значений прогресса Space (const-object enum, см. `space.enums.ts`). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Осмысленные события прогресса по IA §6: повторы и скролл не засчитываются. */
export const ProgressEventType = {
  SECTOR_VISIT: 'sector_visit',
  CASE_INSPECTED: 'case_inspected',
  CHALLENGE_PASSED: 'challenge_passed',
  LAB_EXPERIMENT: 'lab_experiment',
  SCAN: 'scan',
  SECRET_FOUND: 'secret_found',
  /** Вылет в свободный полёт с возвратом (GDD §5, «Первый вылет»); пишет экран `/ship`. */
  FLIGHT_COMPLETED: 'flight_completed',
} as const;
export type ProgressEventType = ValueOf<typeof ProgressEventType>;
