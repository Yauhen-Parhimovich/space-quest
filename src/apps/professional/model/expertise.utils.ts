import { CompetencyDepth, getPublishedLabs } from '@modules/content';
import type { CaseStudy, ContentBundle } from '@modules/content';

import type { ExpertiseArea, ExpertiseSkill } from './expertise.types.ts';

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

function checkGrowth({ competency }: ExpertiseSkill): boolean {
  return competency.depth === CompetencyDepth.GROWTH;
}

/** Оставляет в направлениях подходящие навыки и их кейсы; пустые направления пропускает. */
function filterAreas(
  areas: readonly ExpertiseArea[],
  checkSkill: (skill: ExpertiseSkill) => boolean,
): ExpertiseArea[] {
  return areas.flatMap(({ area, skills, cases }) => {
    const kept = skills.filter(checkSkill);
    if (kept.length === 0) {
      return [];
    }
    const caseIds = new Set(kept.flatMap((skill) => skill.cases.map(({ id }) => id)));
    return [{ area, skills: kept, cases: cases.filter(({ id }) => caseIds.has(id)) }];
  });
}

/** Основные направления: навыки всех уровней, кроме «Развития». */
export function getStrengthAreas(areas: readonly ExpertiseArea[]): ExpertiseArea[] {
  return filterAreas(areas, (skill) => !checkGrowth(skill));
}

/** Зоны развития: только навыки уровня «Развитие». Направление может быть и здесь, и в основных. */
export function getGrowthAreas(areas: readonly ExpertiseArea[]): ExpertiseArea[] {
  return filterAreas(areas, checkGrowth);
}

/** Направление с заданным id, иначе первое. */
export function getExpertiseArea(
  areas: readonly ExpertiseArea[],
  id: string,
): ExpertiseArea | undefined {
  return areas.find(({ area }) => area.id === id) ?? areas[0];
}
