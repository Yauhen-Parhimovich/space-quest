import type { CaseStudy, ContentBundle } from '@modules/content';

import type { ExpertiseArea } from './expertise.types.ts';

/**
 * The engineering map: directions → skills → cases. Directions keep the bundle order and are
 * skipped when they have no published skills; a direction's cases are the union of its skills'
 * cases in case order.
 */
export function buildExpertiseAreas(bundle: ContentBundle): ExpertiseArea[] {
  return bundle.competencyAreas.flatMap((area) => {
    const skills = bundle.competencies
      .filter((competency) => competency.area === area.id)
      .map((competency) => ({
        competency,
        cases: bundle.caseStudies.filter((item) => item.competencyIds.includes(competency.id)),
      }));
    if (skills.length === 0) {
      return [];
    }
    const caseIds = new Set(skills.flatMap(({ cases }) => cases.map(({ id }) => id)));
    const cases: CaseStudy[] = bundle.caseStudies.filter(({ id }) => caseIds.has(id));
    return [{ area, skills, cases }];
  });
}

/** Direction with the given id, falling back to the first one. */
export function getExpertiseArea(
  areas: readonly ExpertiseArea[],
  id: string,
): ExpertiseArea | undefined {
  return areas.find(({ area }) => area.id === id) ?? areas[0];
}
