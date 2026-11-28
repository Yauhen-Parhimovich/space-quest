import { CaseKind } from '@modules/content';
import type { CaseStudy } from '@modules/content';

import { CASE_FILTERS, CATALOGUE_QUERY } from './projects.constants.ts';
import { CaseFilter } from './projects.enums.ts';
import type { CatalogueState } from './projects.types.ts';

/** Cases with the given IDs, in the order of `ids`; unknown IDs are skipped. */
export function getFeaturedCases(cases: readonly CaseStudy[], ids: readonly string[]): CaseStudy[] {
  return ids.flatMap((id) => cases.filter((item) => item.id === id));
}

/** Number of commercial engineering cases (independent creations are not counted). */
export function countEngineeringCases(cases: readonly CaseStudy[]): number {
  return cases.filter(({ kind }) => kind === CaseKind.ENGINEERING).length;
}

function checkCaseFilter(value: unknown): value is CaseFilter {
  return CASE_FILTERS.some((filter) => filter === value);
}

/** First string of a route query value (`?q=a&q=b` → `a`). */
function getFirstString(value: unknown): string {
  const first: unknown = Array.isArray(value) ? value[0] : value;
  return typeof first === 'string' ? first : '';
}

/** Catalogue state from a route query; unknown or missing values fall back to defaults. */
export function toCatalogueState(query: Readonly<Record<string, unknown>>): CatalogueState {
  const kind = getFirstString(query[CATALOGUE_QUERY.KIND]);
  return {
    filter: checkCaseFilter(kind) ? kind : CaseFilter.ALL,
    search: getFirstString(query[CATALOGUE_QUERY.SEARCH]),
  };
}

/** Route query for a catalogue state; defaults are omitted to keep URLs short. */
export function buildCatalogueQuery({ filter, search }: CatalogueState): Record<string, string> {
  const query: Record<string, string> = {};
  if (filter !== CaseFilter.ALL) {
    query[CATALOGUE_QUERY.KIND] = filter;
  }
  const trimmed = search.trim();
  if (trimmed !== '') {
    query[CATALOGUE_QUERY.SEARCH] = trimmed;
  }
  return query;
}

function toSearchText({ label, title, summary, stack }: CaseStudy): string {
  return [label, title, summary, ...stack].join(' ').toLocaleLowerCase();
}

/**
 * Cases of the selected kind whose label, title, summary or stack contain every word of the
 * search, case-insensitively.
 */
export function filterCases(
  cases: readonly CaseStudy[],
  { filter, search }: CatalogueState,
): CaseStudy[] {
  const words = search.toLocaleLowerCase().split(/\s+/u).filter(Boolean);
  return cases.filter((item) => {
    if (filter !== CaseFilter.ALL && item.kind !== filter) {
      return false;
    }
    const text = toSearchText(item);
    return words.every((word) => text.includes(word));
  });
}
