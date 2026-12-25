import { DemoKind, PublicationStatus, SectorId } from '../model';
import type { ContentBundle, EntityRef, EntityType, RelatedLink } from '../model';
import type { ContentIssue } from '../validation';

function collectUniqueValues(
  collection: string,
  values: readonly string[],
  issues: ContentIssue[],
  field = 'id',
): ReadonlySet<string> {
  const seen = new Set<string>();
  for (const [index, value] of values.entries()) {
    if (seen.has(value)) {
      issues.push({
        path: `${collection}.${index}.${field}`,
        message: `Duplicate ${field} "${value}"`,
      });
    }
    seen.add(value);
  }
  return seen;
}

/**
 * Межсущностные проверки, которые схемы выразить не могут: уникальность ID и slug, разрешение
 * каждой связи и `EntityRef`, описание каждого сектора space, согласованность кейса с его
 * лабораториями и отсутствие дублей текста на странице кейса.
 */
export function checkIntegrity(bundle: ContentBundle): ContentIssue[] {
  const issues: ContentIssue[] = [];
  const ids: Readonly<Record<EntityType, ReadonlySet<string>>> = {
    case: collectUniqueValues(
      'caseStudies',
      bundle.caseStudies.map(({ id }) => id),
      issues,
    ),
    solution: collectUniqueValues(
      'solutions',
      bundle.solutions.map(({ id }) => id),
      issues,
    ),
    competency: collectUniqueValues(
      'competencies',
      bundle.competencies.map(({ id }) => id),
      issues,
    ),
    lab: collectUniqueValues(
      'labs',
      bundle.labs.map(({ id }) => id),
      issues,
    ),
    experience: collectUniqueValues(
      'experiences',
      bundle.experiences.map(({ id }) => id),
      issues,
    ),
    project: collectUniqueValues(
      'projects',
      bundle.projects.map(({ id }) => id),
      issues,
    ),
    sector: collectUniqueValues(
      'sectors',
      bundle.sectors.map(({ id }) => id),
      issues,
    ),
  };
  const areaIds = collectUniqueValues(
    'competencyAreas',
    bundle.competencyAreas.map(({ id }) => id),
    issues,
  );
  collectUniqueValues(
    'caseStudies',
    bundle.caseStudies.map(({ slug }) => slug),
    issues,
    'slug',
  );
  collectUniqueValues(
    'labs',
    bundle.labs.map(({ slug }) => slug),
    issues,
    'slug',
  );

  function expectRef(ref: EntityRef, path: string, owner: string): void {
    if (!ids[ref.type].has(ref.id)) {
      issues.push({ path, message: `Unknown ${ref.type} "${ref.id}" referenced by ${owner}` });
    }
  }

  function expectRefs(type: EntityType, values: readonly string[], path: string, owner: string) {
    for (const [index, id] of values.entries()) {
      if (!ids[type].has(id)) {
        issues.push({
          path: `${path}.${index}`,
          message: `Unknown ${type} "${id}" referenced by ${owner}`,
        });
      }
    }
  }

  function expectLinks(links: readonly RelatedLink[], path: string, owner: string): void {
    for (const [index, link] of links.entries()) {
      if (link.kind === 'internal') {
        expectRef(link.target, `${path}.${index}.target`, owner);
      }
    }
  }

  for (const [index, { id, caseIds }] of bundle.experiences.entries()) {
    expectRefs('case', caseIds, `experiences.${index}.caseIds`, id);
  }
  for (const [index, study] of bundle.caseStudies.entries()) {
    const path = `caseStudies.${index}`;
    expectRefs('competency', study.competencyIds, `${path}.competencyIds`, study.id);
    expectRefs('solution', study.solutionIds, `${path}.solutionIds`, study.id);
    expectRefs('lab', study.explore.labIds, `${path}.explore.labIds`, study.id);
    expectRef({ type: 'sector', id: study.explore.sectorId }, `${path}.explore.sectorId`, study.id);
    if (study.projectId !== undefined) {
      expectRef({ type: 'project', id: study.projectId }, `${path}.projectId`, study.id);
    }
    expectLinks(study.related, `${path}.related`, study.id);
  }
  const builtLabIds = new Set(
    bundle.labs
      .filter(({ publication }) => publication.status !== PublicationStatus.PLANNED)
      .map(({ id }) => id),
  );
  for (const [index, study] of bundle.caseStudies.entries()) {
    const path = `caseStudies.${index}`;
    // Реализованная лаборатория кейса — его демонстрация: «Демонстрация: Нет» было бы неправдой.
    const builtLabId = study.explore.labIds.find((labId) => builtLabIds.has(labId));
    if (study.publication.demo === DemoKind.NONE && builtLabId !== undefined) {
      issues.push({
        path: `${path}.publication.demo`,
        message: `${study.id} has demo "none" but its lab ${builtLabId} is implemented`,
      });
    }
    // «Задача» и вводный абзац стоят на одной странице — дословный повтор недопустим.
    if (study.brief.problem.trim() === study.summary.trim()) {
      issues.push({
        path: `${path}.brief.problem`,
        message: `${study.id} repeats its summary in brief.problem`,
      });
    }
  }
  for (const [index, { id, competencyIds }] of bundle.solutions.entries()) {
    expectRefs('competency', competencyIds, `solutions.${index}.competencyIds`, id);
  }
  for (const [index, { id, competencyIds }] of bundle.labs.entries()) {
    expectRefs('competency', competencyIds, `labs.${index}.competencyIds`, id);
  }
  for (const [index, { id, area }] of bundle.competencies.entries()) {
    if (!areaIds.has(area)) {
      issues.push({
        path: `competencies.${index}.area`,
        message: `Unknown area "${area}" referenced by ${id}`,
      });
    }
  }
  for (const [index, { id, links }] of bundle.projects.entries()) {
    expectLinks(links, `projects.${index}.links`, id);
  }
  for (const sectorId of Object.values(SectorId)) {
    if (!ids.sector.has(sectorId)) {
      issues.push({ path: 'sectors', message: `Sector "${sectorId}" is not described` });
    }
  }

  return issues;
}
