import type { CaseFilter } from './projects.enums.ts';

/** Catalogue state that lives in the URL query. */
export type CatalogueState = { filter: CaseFilter; search: string };
