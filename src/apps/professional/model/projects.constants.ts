import { Tone } from '@shared/ui/model';
import { DemoKind, PublicationStatus } from '@modules/content';

import { CaseFilter } from './projects.enums.ts';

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

/** Тон бейджа для каждого статуса публикации; смысл всегда несёт текст бейджа. */
export const PUBLICATION_STATUS_TONE: Readonly<Record<PublicationStatus, Tone>> = {
  [PublicationStatus.APPROVED_PUBLIC]: Tone.SUCCESS,
  [PublicationStatus.IMPLEMENTED_UNVERIFIED]: Tone.NEUTRAL,
  [PublicationStatus.PLANNED]: Tone.PLANNED,
  [PublicationStatus.ILLUSTRATIVE]: Tone.ACCENT,
  [PublicationStatus.VERIFIED_PRIVATE]: Tone.DANGER,
};

/** Статусы в легенде: всё, что может попасть на публичный сайт. */
export const LEGEND_STATUSES: readonly PublicationStatus[] = [
  PublicationStatus.APPROVED_PUBLIC,
  PublicationStatus.IMPLEMENTED_UNVERIFIED,
  PublicationStatus.PLANNED,
  PublicationStatus.ILLUSTRATIVE,
];

/** Виды демо в легенде (у `none` бейджа нет). */
export const LEGEND_DEMO_KINDS = [DemoKind.DEMO, DemoKind.SYNTHETIC] as const;
