import type { ContentBundle, Locale } from '@modules/content';

import type { FinaleSkill } from './finale.types.ts';

const minuteMs = 60_000;
const minutesInHour = 60;
const minutesInDay = 24 * minutesInHour;

/**
 * Навыки, которые показывают миссии: направления компетенций с числом изученных миссий, в
 * порядке контента. Направление без миссий пропускается: открыть его в Space нельзя.
 */
export function buildFinaleSkills(
  content: ContentBundle,
  checkInspected: (caseId: string) => boolean,
): FinaleSkill[] {
  return content.competencyAreas.flatMap((area) => {
    const skillIds = new Set(
      content.competencies.filter((item) => item.area === area.id).map((item) => item.id),
    );
    const cases = content.caseStudies.filter((study) =>
      study.competencyIds.some((id) => skillIds.has(id)),
    );
    if (cases.length === 0) {
      return [];
    }
    const done = cases.filter((study) => checkInspected(study.id)).length;
    return [{ id: area.id, label: area.label, done }];
  });
}

/** Целых минут от первого до последнего события; одно событие или ни одного — 0. */
export function getSpentMinutes(events: ReadonlyArray<{ at: string }>): number {
  const moments = events.map((event) => Date.parse(event.at));
  if (moments.length === 0) {
    return 0;
  }
  return Math.floor((Math.max(...moments) - Math.min(...moments)) / minuteMs);
}

function formatUnit(locale: Locale, value: number, unit: 'day' | 'hour' | 'minute'): string {
  return new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'short' }).format(value);
}

/** «25 мин», «2 ч 5 мин», от суток — целые дни; меньше минуты — готовая строка словаря. */
export function formatSpentTime(locale: Locale, minutes: number, lessThanMinute: string): string {
  if (minutes < 1) {
    return lessThanMinute;
  }
  if (minutes >= minutesInDay) {
    return formatUnit(locale, Math.floor(minutes / minutesInDay), 'day');
  }
  const hours = Math.floor(minutes / minutesInHour);
  const rest = minutes % minutesInHour;
  return [
    hours > 0 ? formatUnit(locale, hours, 'hour') : '',
    rest > 0 ? formatUnit(locale, rest, 'minute') : '',
  ]
    .filter((part) => part !== '')
    .join(' ');
}
