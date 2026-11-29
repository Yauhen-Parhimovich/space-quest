import type { CaseFilter } from './projects.enums.ts';

/** Состояние каталога, живущее в query URL. */
export type CatalogueState = { filter: CaseFilter; search: string };
