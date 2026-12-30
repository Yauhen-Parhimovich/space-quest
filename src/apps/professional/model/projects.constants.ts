import { Tone } from '@shared/ui/model';
import { DemoKind } from '@modules/content';

import { CaseFilter, CaseStatus } from './projects.enums.ts';

/**
 * Избранные кейсы в порядке показа — редакционная последовательность из IA: сложная бизнес-логика,
 * независимость от API, эволюция легаси. Общие для главной и каталога.
 */
export const FEATURED_CASE_IDS: readonly string[] = ['G-02', 'G-01', 'G-04'];

/** Фильтры в порядке показа. */
export const CASE_FILTERS: readonly CaseFilter[] = [
  CaseFilter.ALL,
  CaseFilter.ENGINEERING,
  CaseFilter.INDEPENDENT,
];

/** Ключи query, хранящие состояние каталога в URL. */
export const CATALOGUE_QUERY = { KIND: 'kind', SEARCH: 'q' } as const;

/** Тон бейджа для каждого публичного статуса; смысл всегда несёт текст бейджа. */
export const CASE_STATUS_TONE: Readonly<Record<CaseStatus, Tone>> = {
  [CaseStatus.COMMERCIAL]: Tone.SUCCESS,
  [CaseStatus.MVP]: Tone.PLANNED,
  [CaseStatus.PROTOTYPE]: Tone.PLANNED,
  [CaseStatus.IN_PROGRESS]: Tone.PLANNED,
};

/** Статусы в легенде в порядке показа. */
export const LEGEND_STATUSES: readonly CaseStatus[] = [
  CaseStatus.COMMERCIAL,
  CaseStatus.MVP,
  CaseStatus.PROTOTYPE,
  CaseStatus.IN_PROGRESS,
];

/** Виды демо в легенде: на сайте все демонстрации — на синтетических данных. */
export const LEGEND_DEMO_KINDS = [DemoKind.SYNTHETIC] as const;
