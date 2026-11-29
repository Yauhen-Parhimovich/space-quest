import type { CaseStudy, LabExperiment } from '@modules/content';

import { LAB_DEMO_CASES, LAB_DEMOS, LAB_FILTERS, LAB_QUERY } from './lab.constants.ts';
import { LabEntryStatus, LabFilter } from './lab.enums.ts';
import { Section } from './shell.enums.ts';
import { getFirstString, getSectionPath } from './shell.utils.ts';
import type { LabCatalogueState, LabEntry } from './lab.types.ts';

/** Путь записи лаборатории без префикса локали. */
export function getLabPath(slug: string): string {
  return `${getSectionPath(Section.LAB)}/${slug}`;
}

function toDemoEntries(cases: readonly CaseStudy[]): LabEntry[] {
  return LAB_DEMOS.flatMap((demo) =>
    cases
      .filter(({ id }) => id === LAB_DEMO_CASES[demo])
      .map(({ id, slug, label, summary }) => ({
        id,
        slug,
        title: label,
        summary,
        status: LabEntryStatus.DEMO,
        demo,
      })),
  );
}

function toPlannedEntry({ id, slug, title, summary }: LabExperiment): LabEntry {
  return { id, slug, title, summary, status: LabEntryStatus.PLANNED };
}

/**
 * Каталог лаборатории: сначала работающие песочницы кейсов, затем эксперименты Engineering Lab.
 * Эксперимент, чей slug уже занят песочницей, пропускается — адрес записи должен быть однозначным.
 */
export function buildLabEntries(
  cases: readonly CaseStudy[],
  labs: readonly LabExperiment[],
): LabEntry[] {
  const demos = toDemoEntries(cases);
  const planned = labs
    .filter(({ slug }) => demos.every((entry) => entry.slug !== slug))
    .map(toPlannedEntry);
  return [...demos, ...planned];
}

export function getLabEntryBySlug(
  entries: readonly LabEntry[],
  slug: string,
): LabEntry | undefined {
  return entries.find((entry) => entry.slug === slug);
}

function checkLabFilter(value: unknown): value is LabFilter {
  return LAB_FILTERS.some((filter) => filter === value);
}

/** Состояние каталога из query маршрута; неизвестное значение — фильтр по умолчанию. */
export function toLabCatalogueState(query: Readonly<Record<string, unknown>>): LabCatalogueState {
  const status = getFirstString(query[LAB_QUERY.STATUS]);
  return { filter: checkLabFilter(status) ? status : LabFilter.ALL };
}

/** Query маршрута для состояния каталога; фильтр по умолчанию опускается. */
export function buildLabCatalogueQuery({ filter }: LabCatalogueState): Record<string, string> {
  return filter === LabFilter.ALL ? {} : { [LAB_QUERY.STATUS]: filter };
}

export function filterLabEntries(
  entries: readonly LabEntry[],
  { filter }: LabCatalogueState,
): LabEntry[] {
  return filter === LabFilter.ALL
    ? [...entries]
    : entries.filter(({ status }) => status === filter);
}
