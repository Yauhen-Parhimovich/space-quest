import type { CaseStudy, ContentBundle } from '@modules/content';

import { CASE_LAYERS } from './case.constants.ts';
import { CaseLayer } from './case.enums.ts';
import { Section } from './shell.enums.ts';
import { getSectionPath } from './shell.utils.ts';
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

/** Решения и компетенции, на которые ссылается кейс. */
export function getCaseRelations(bundle: ContentBundle, item: CaseStudy): CaseRelations {
  return {
    solutions: pickByIds(bundle.solutions, item.solutionIds),
    competencies: pickByIds(bundle.competencies, item.competencyIds),
  };
}

/**
 * Работающие песочницы кейса — его демонстрация: своя песочница кейса, затем песочницы его
 * лабораторий в порядке `explore.labIds`. В каталоге (`buildLabEntries`) только песочницы.
 */
export function getCaseSandboxes(entries: readonly LabEntry[], item: CaseStudy): LabEntry[] {
  return pickByIds(entries, [item.id, ...item.explore.labIds]);
}

/** Слои кейса в порядке чтения; без песочниц исследовать нечего — слоя «Интерактивно» нет. */
export function getCaseLayers(sandboxes: readonly LabEntry[]): readonly CaseLayer[] {
  return sandboxes.length > 0
    ? CASE_LAYERS
    : CASE_LAYERS.filter((layer) => layer !== CaseLayer.EXPLORE);
}

/** Слой кейса после заданного или `undefined` для последнего слоя. */
export function getNextLayer(
  layers: readonly CaseLayer[],
  layer: CaseLayer,
): CaseLayer | undefined {
  return layers[layers.indexOf(layer) + 1];
}

/** Миссия Space для кейса (`/space/mission/:caseId` в IA). */
export function getMissionUrl(spaceUrl: string, caseId: string): string {
  const base = spaceUrl.endsWith('/') ? spaceUrl : `${spaceUrl}/`;
  return `${base}mission/${encodeURIComponent(caseId)}`;
}
