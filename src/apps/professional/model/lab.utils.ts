import { getPublishedLabs } from '@modules/content';
import { LAB_DEMO_SOURCES, LAB_DEMOS } from '@modules/lab-demos';
import type { CaseStudy, LabExperiment } from '@modules/content';
import type { LabDemo } from '@modules/lab-demos';

import { LabEntryStatus } from './lab.enums.ts';
import { Section } from './shell.enums.ts';
import { getSectionPath } from './shell.utils.ts';
import type { LabEntry } from './lab.types.ts';

/** Путь записи лаборатории без префикса локали. */
export function getLabPath(slug: string): string {
  return `${getSectionPath(Section.LAB)}/${slug}`;
}

/** Запись песочницы из её источника — кейса или эксперимента; пусто, если источника нет. */
function buildDemoEntries(
  demo: LabDemo,
  cases: readonly CaseStudy[],
  labs: readonly LabExperiment[],
): LabEntry[] {
  const source = LAB_DEMO_SOURCES[demo];
  const fromCases = cases
    .filter(({ id }) => id === source)
    .map(({ id, slug, label, summary }) => ({
      id,
      slug,
      title: label,
      summary,
      status: LabEntryStatus.DEMO,
      demo,
      caseSlug: slug,
    }));
  const fromLabs = labs
    .filter(({ id }) => id === source)
    .map(({ id, slug, title, summary }) => ({
      id,
      slug,
      title,
      summary,
      status: LabEntryStatus.DEMO,
      demo,
    }));
  return [...fromCases, ...fromLabs];
}

/**
 * Каталог лаборатории — только работающие песочницы в редакционном порядке `LAB_DEMOS`.
 * Запланированные эксперименты публично не показываются: у них нет ни карточки, ни страницы.
 */
export function buildLabEntries(
  cases: readonly CaseStudy[],
  labs: readonly LabExperiment[],
): LabEntry[] {
  const published = getPublishedLabs(labs);
  return LAB_DEMOS.flatMap((demo) => buildDemoEntries(demo, cases, published));
}

export function getLabEntryBySlug(
  entries: readonly LabEntry[],
  slug: string,
): LabEntry | undefined {
  return entries.find((entry) => entry.slug === slug);
}
