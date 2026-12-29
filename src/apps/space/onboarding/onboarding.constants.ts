import { SectorId } from '@modules/content';

import { ProgressEventType } from '../progress';
import type { RoutePoint } from './onboarding.types.ts';

/**
 * Быстрый маршрут (макет 10.D3): лучшая миссия, лучшая песочница, связь. Точка пройдена, когда в
 * журнале прогресса есть её событие, — отдельного учёта у маршрута нет.
 */
export const QUICK_ROUTE: readonly RoutePoint[] = [
  { type: ProgressEventType.CASE_INSPECTED, id: 'G-01' },
  { type: ProgressEventType.LAB_EXPERIMENT, id: 'L01' },
  { type: ProgressEventType.SECTOR_VISIT, id: SectorId.RELAY },
];

/** Параметр адреса карты: показать карточку знакомства ещё раз. */
export const INTRO_QUERY = 'intro';

/** Карта с открытой карточкой знакомства — ссылка из журнала. */
export const INTRO_PATH = `/?${INTRO_QUERY}=1`;
