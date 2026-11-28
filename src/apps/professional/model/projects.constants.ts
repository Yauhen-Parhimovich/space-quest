import { Tone } from '@shared/ui/model';
import { DemoKind, PublicationStatus } from '@modules/content';

import { CaseFilter } from './projects.enums.ts';

/**
 * Featured case stories, in display order — the editorial sequence from the IA: complex business
 * logic, API independence, legacy evolution. Shared by the home page and the catalogue.
 */
export const FEATURED_CASE_IDS: readonly string[] = ['G-02', 'G-01', 'G-04'];

/** Filters in display order. */
export const CASE_FILTERS: readonly CaseFilter[] = [
  CaseFilter.ALL,
  CaseFilter.ENGINEERING,
  CaseFilter.INDEPENDENT,
];

/** Query keys that keep the catalogue state in the URL. */
export const CATALOGUE_QUERY = { KIND: 'kind', SEARCH: 'q' } as const;

/** Badge tone per publication status; the badge text always carries the meaning. */
export const PUBLICATION_STATUS_TONE: Readonly<Record<PublicationStatus, Tone>> = {
  [PublicationStatus.APPROVED_PUBLIC]: Tone.SUCCESS,
  [PublicationStatus.IMPLEMENTED_UNVERIFIED]: Tone.NEUTRAL,
  [PublicationStatus.PLANNED]: Tone.PLANNED,
  [PublicationStatus.ILLUSTRATIVE]: Tone.ACCENT,
  [PublicationStatus.VERIFIED_PRIVATE]: Tone.DANGER,
};

/** Statuses explained in the legend: everything that can reach the public site. */
export const LEGEND_STATUSES: readonly PublicationStatus[] = [
  PublicationStatus.APPROVED_PUBLIC,
  PublicationStatus.IMPLEMENTED_UNVERIFIED,
  PublicationStatus.PLANNED,
  PublicationStatus.ILLUSTRATIVE,
];

/** Demo kinds explained in the legend (`none` has no badge). */
export const LEGEND_DEMO_KINDS = [DemoKind.DEMO, DemoKind.SYNTHETIC] as const;
