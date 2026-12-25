import { getPublishedLabs } from '@modules/content';
import type { CaseStudy, ContentBundle } from '@modules/content';

import { CASE_LAYERS } from './case.constants.ts';
import { Section } from './shell.enums.ts';
import { getSectionPath } from './shell.utils.ts';
import type { CaseLayer } from './case.enums.ts';
import type { CaseRelations } from './case.types.ts';
import type { LabEntry } from './lab.types.ts';

/** Кейс с заданным slug, если есть. */
export function getCaseBySlug(cases: readonly CaseStudy[], slug: string): CaseStudy | undefined {
  return cases.find((item) => item.slug === slug);
}

/** Абсолютный путь страницы кейса без префикса локали. */
export function getCasePath(slug: string): string {
  return `${getSectionPath(Section.PROJECTS)}/${slug}`;
}

/** Элементы с заданными ID в порядке `ids`; неизвестные ID пропускаются. */
export function pickByIds<T extends { id: string }>(
  items: readonly T[],
  ids: readonly string[],
): T[] {
  return ids.flatMap((id) => items.filter((item) => item.id === id));
}

/** Решения, компетенции и опубликованные лаборатории, на которые ссылается кейс. */
export function getCaseRelations(bundle: ContentBundle, item: CaseStudy): CaseRelations {
  return {
    solutions: pickByIds(bundle.solutions, item.solutionIds),
    competencies: pickByIds(bundle.competencies, item.competencyIds),
    labs: pickByIds(getPublishedLabs(bundle.labs), item.explore.labIds),
  };
}

/**
 * Работающие песочницы кейса — его демонстрация: своя песочница кейса, затем песочницы его
 * лабораторий в порядке `explore.labIds`. В каталоге (`buildLabEntries`) только песочницы.
 */
export function getCaseSandboxes(entries: readonly LabEntry[], item: CaseStudy): LabEntry[] {
  return pickByIds(entries, [item.id, ...item.explore.labIds]);
}

/** Слой после заданного или `undefined` для последнего слоя. */
export function getNextLayer(layer: CaseLayer): CaseLayer | undefined {
  return CASE_LAYERS[CASE_LAYERS.indexOf(layer) + 1];
}

/** Миссия Space для кейса (`/space/mission/:caseId` в IA). */
export function getMissionUrl(spaceUrl: string, caseId: string): string {
  const base = spaceUrl.endsWith('/') ? spaceUrl : `${spaceUrl}/`;
  return `${base}mission/${encodeURIComponent(caseId)}`;
}
