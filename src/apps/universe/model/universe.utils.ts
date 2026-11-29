import { Locale, ProfessionalSection } from '@modules/content';
import type { CaseStudy, ContentBundle, Sector } from '@modules/content';

import { NAV_BY_ROUTE, PROFESSIONAL_SECTION_BY_ROUTE } from './universe.constants.ts';
import { RouteName } from './universe.enums.ts';
import type { NavRouteName, UniverseLocation } from './universe.types.ts';

const routeNames: readonly unknown[] = Object.values(RouteName);

export function checkRouteName(value: unknown): value is RouteName {
  return routeNames.includes(value);
}

/** Первая строка параметра маршрута (`string | string[]`); иначе пустая строка. */
export function getRouteParam(value: unknown): string {
  const first: unknown = Array.isArray(value) ? value[0] : value;
  return typeof first === 'string' ? first : '';
}

export function findSector(content: ContentBundle, id: string): Sector | undefined {
  return content.sectors.find((sector) => sector.id === id);
}

export function findCaseStudy(content: ContentBundle, id: string): CaseStudy | undefined {
  return content.caseStudies.find((item) => item.id === id);
}

/** Пункт навигации, к которому относится маршрут. */
export function getNavRouteName(name: RouteName): NavRouteName | undefined {
  return NAV_BY_ROUTE[name];
}

function getSectionPath(section: ProfessionalSection): string {
  return section === ProfessionalSection.HOME ? '/' : `/${section}`;
}

/**
 * Путь соответствующей точки Professional (без префикса локали): сектор → его раздел,
 * миссия → страница кейса, станция → лаборатория. Без контекста — главная.
 */
export function getProfessionalPath(location: UniverseLocation, content: ContentBundle): string {
  const fallback = getSectionPath(PROFESSIONAL_SECTION_BY_ROUTE[location.name]);
  if (location.name === RouteName.SECTOR) {
    const section = findSector(content, location.id)?.professionalSection;
    return section === undefined ? fallback : getSectionPath(section);
  }
  if (location.name === RouteName.MISSION) {
    const item = findCaseStudy(content, location.id);
    return item ? `${fallback}/${item.slug}` : fallback;
  }
  return fallback;
}

/**
 * Абсолютная ссылка в Professional. Локаль по умолчанию (RU) идёт без префикса, как в
 * `prefix_except_default` у Nuxt i18n: `/en/projects`, но `/projects`.
 */
export function buildProfessionalUrl(baseUrl: string, locale: Locale, path: string): string {
  const base = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  const prefix = locale === Locale.RU ? '' : `/${locale}`;
  const tail = path === '/' && prefix !== '' ? '' : path;
  return `${base}${prefix}${tail}`;
}
