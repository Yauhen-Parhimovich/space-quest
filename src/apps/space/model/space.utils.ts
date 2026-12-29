import { getPublishedLabs, LabTrack, Locale, ProfessionalSection } from '@modules/content';
import { LAB_DEMO_SOURCES, LAB_DEMOS } from '@modules/lab-demos';
import type { CaseStudy, ContentBundle, LabExperiment, Sector } from '@modules/content';
import type { LabDemo } from '@modules/lab-demos';

import { NAV_BY_ROUTE, PROFESSIONAL_SECTION_BY_ROUTE } from './space.constants.ts';
import { RouteName } from './space.enums.ts';
import type {
  NavRouteName,
  PluralForms,
  ScrollBox,
  ScrollEdges,
  SpaceLocation,
} from './space.types.ts';

const routeNames: readonly unknown[] = Object.values(RouteName);

// Дробный scrollLeft при масштабировании не доходит до края ровно — допуск в пиксель.
const scrollEdgeTolerance = 1;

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

/** Песочница эксперимента: та, чей источник — запись с этим ID; `undefined` — песочницы нет. */
export function findLabDemo(labId: string): LabDemo | undefined {
  return LAB_DEMOS.find((demo) => LAB_DEMO_SOURCES[demo] === labId);
}

/**
 * Эксперименты, которые Space показывает и засчитывает: опубликованные (`getPublishedLabs`) и с
 * песочницей; с треком — только эксперименты этого отсека. Запланированных в Space нет нигде.
 */
export function getPlayableLabs(content: ContentBundle, track?: LabTrack): LabExperiment[] {
  return getPublishedLabs(content.labs).filter(
    (lab) => findLabDemo(lab.id) !== undefined && (track === undefined || lab.track === track),
  );
}

/** Эксперимент станции по ID — только из играбельных (`getPlayableLabs`). */
export function findPlayableLab(content: ContentBundle, id: string): LabExperiment | undefined {
  return getPlayableLabs(content).find((lab) => lab.id === id);
}

/** Экран миссии. */
export function getMissionPath(caseId: string): string {
  return `/mission/${caseId}`;
}

/** Экран эксперимента на станции. */
export function getLabPath(labId: string): string {
  return `/station/lab/${labId}`;
}

/** Экран отсека, которому принадлежит трек эксперимента. */
export function getBayPath(track: LabTrack): string {
  return track === LabTrack.CREATIVE ? '/station/creative' : '/station/engineering';
}

/** Пункт навигации, к которому относится маршрут. */
export function getNavRouteName(name: RouteName): NavRouteName | undefined {
  return NAV_BY_ROUTE[name];
}

export function getSectionPath(section: ProfessionalSection): string {
  return section === ProfessionalSection.HOME ? '/' : `/${section}`;
}

/**
 * Путь соответствующей точки Professional (без префикса локали): сектор → его раздел,
 * миссия → страница кейса, станция → лаборатория. Без контекста — главная.
 */
export function getProfessionalPath(location: SpaceLocation, content: ContentBundle): string {
  const fallback = getSectionPath(PROFESSIONAL_SECTION_BY_ROUTE[location.name]);
  if (location.name === RouteName.SECTOR) {
    const section = findSector(content, location.id)?.professionalSection;
    return section === undefined ? fallback : getSectionPath(section);
  }
  if (location.name === RouteName.MISSION) {
    const item = findCaseStudy(content, location.id);
    return item ? `${fallback}/${item.slug}` : fallback;
  }
  if (location.name === RouteName.STATION_LAB) {
    const lab = findPlayableLab(content, location.id);
    return lab ? `${fallback}/${lab.slug}` : fallback;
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

/** Форма слова для числа по правилам локали: «1 эксперимент», «3 эксперимента», «12 экспериментов». */
export function getPluralForm(locale: Locale, count: number, forms: PluralForms): string {
  return forms[new Intl.PluralRules(locale).select(count)] ?? forms.other;
}

/** Где у прокручиваемой полосы скрыто содержимое; полоса без переполнения — нигде. */
export function getScrollEdges(box: ScrollBox): ScrollEdges {
  return {
    start: box.scrollLeft > scrollEdgeTolerance,
    end: box.scrollLeft + box.clientWidth < box.scrollWidth - scrollEdgeTolerance,
  };
}

/**
 * `scrollLeft`, при котором пункт (`itemStart` — его левый край от начала содержимого) стоит по
 * центру полосы; у краёв — ближайшая допустимая прокрутка.
 */
export function getCenteredScrollLeft(
  box: ScrollBox,
  itemStart: number,
  itemWidth: number,
): number {
  const maxScroll = Math.max(0, box.scrollWidth - box.clientWidth);
  const centered = itemStart - (box.clientWidth - itemWidth) / 2;
  return Math.min(maxScroll, Math.max(0, centered));
}
