import { getPublishedLabs } from '@modules/content';
import type { CaseStudy, ContentBundle } from '@modules/content';

import type { ExpertiseArea } from './expertise.types.ts';

/**
 * Инженерная карта: направления → навыки → кейсы. Направления сохраняют порядок бандла и
 * пропускаются, если у них нет опубликованных навыков; кейсы направления — объединение кейсов
 * его навыков в порядке кейсов. Песочницы идут отдельно от кейсов: это практика на синтетических
 * данных, а не подтверждение коммерческого опыта.
 */
export function buildExpertiseAreas(bundle: ContentBundle): ExpertiseArea[] {
  const labs = getPublishedLabs(bundle.labs);
  return bundle.competencyAreas.flatMap((area) => {
    const skills = bundle.competencies
      .filter((competency) => competency.area === area.id)
      .map((competency) => ({
        competency,
        cases: bundle.caseStudies.filter((item) => item.competencyIds.includes(competency.id)),
        labs: labs.filter((lab) => lab.competencyIds.includes(competency.id)),
      }));
    if (skills.length === 0) {
      return [];
    }
    const caseIds = new Set(skills.flatMap(({ cases }) => cases.map(({ id }) => id)));
    const cases: CaseStudy[] = bundle.caseStudies.filter(({ id }) => caseIds.has(id));
    return [{ area, skills, cases }];
  });
}

/** Направление с заданным id, иначе первое. */
export function getExpertiseArea(
  areas: readonly ExpertiseArea[],
  id: string,
): ExpertiseArea | undefined {
  return areas.find(({ area }) => area.id === id) ?? areas[0];
}
