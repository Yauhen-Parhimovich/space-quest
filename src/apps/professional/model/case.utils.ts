import type { CaseStudy, ContentBundle } from '@modules/content';

import { CASE_LAYERS } from './case.constants.ts';
import { Section } from './shell.enums.ts';
import { getSectionPath } from './shell.utils.ts';
import type { CaseLayer } from './case.enums.ts';
import type { CaseRelations } from './case.types.ts';

/** Case with the given slug, if any. */
export function getCaseBySlug(cases: readonly CaseStudy[], slug: string): CaseStudy | undefined {
  return cases.find((item) => item.slug === slug);
}

/** Absolute path of a case page, without the locale prefix. */
export function getCasePath(slug: string): string {
  return `${getSectionPath(Section.PROJECTS)}/${slug}`;
}

/** Items with the given IDs, in the order of `ids`; unknown IDs are skipped. */
export function pickByIds<T extends { id: string }>(
  items: readonly T[],
  ids: readonly string[],
): T[] {
  return ids.flatMap((id) => items.filter((item) => item.id === id));
}

/** Solutions, competencies, labs and the universe sector a case links to. */
export function getCaseRelations(bundle: ContentBundle, item: CaseStudy): CaseRelations {
  return {
    solutions: pickByIds(bundle.solutions, item.solutionIds),
    competencies: pickByIds(bundle.competencies, item.competencyIds),
    labs: pickByIds(bundle.labs, item.explore.labIds),
    sector: bundle.sectors.find(({ id }) => id === item.explore.sectorId),
  };
}

/** Layer after the given one, or `undefined` for the last layer. */
export function getNextLayer(layer: CaseLayer): CaseLayer | undefined {
  return CASE_LAYERS[CASE_LAYERS.indexOf(layer) + 1];
}

/** Universe mission of a case (`/universe/mission/:caseId` in the IA). */
export function getMissionUrl(universeUrl: string, caseId: string): string {
  const base = universeUrl.endsWith('/') ? universeUrl : `${universeUrl}/`;
  return `${base}mission/${encodeURIComponent(caseId)}`;
}
