import type { ComputedRef } from 'vue';

import type { ContentBundle, Locale } from '@modules/content';

import type { RouteName } from './universe.enums.ts';

/** Экраны, которые в каркасе показываются заглушкой и наполняются в шагах 5.5–5.10. */
export type PlannedRouteName =
  | typeof RouteName.STATION
  | typeof RouteName.STATION_ENGINEERING
  | typeof RouteName.STATION_CREATIVE
  | typeof RouteName.TERMINAL
  | typeof RouteName.JOURNAL
  | typeof RouteName.SHIP
  | typeof RouteName.ARCHITECTURE;

/** Пункты глобальной навигации. */
export type NavRouteName =
  | typeof RouteName.GALAXY
  | typeof RouteName.STATION
  | typeof RouteName.TERMINAL
  | typeof RouteName.JOURNAL
  | typeof RouteName.SHIP
  | typeof RouteName.ARCHITECTURE;

export type NavRoute = { name: NavRouteName; path: string; glyph: string };

export type PlannedRoute = { name: PlannedRouteName; path: string };

/** Где находится посетитель: имя маршрута и смысловой ID (сектор или кейс), если он есть. */
export type UniverseLocation = { name: RouteName; id: string };

type ScreenTexts = { eyebrow: string; title: string; lead: string };

export type UniverseTexts = {
  skipLink: string;
  brandName: string;
  brandSub: string;
  navLabel: string;
  mode: string;
  professional: string;
  nav: Record<NavRouteName, string>;
  /** Короткие подписи экранов для верхней панели. */
  trail: Record<RouteName, string>;
  galaxy: ScreenTexts & { sectorsTitle: string; sectorEyebrow: string };
  sector: { eyebrow: string; toProfessional: string; gameOnly: string };
  mission: { eyebrow: string; toProfessional: string };
  planned: Record<PlannedRouteName, ScreenTexts>;
  plannedStatus: string;
  backToGalaxy: string;
  notFound: ScreenTexts & { toProfessional: string };
};

/** Всё, что приложение получает при старте: локаль, публичный контент и тексты интерфейса. */
export type UniverseContext = {
  locale: Locale;
  content: ContentBundle;
  texts: UniverseTexts;
  /** Точка входа Professional, к ней добавляется путь раздела. */
  professionalUrl: string;
};

/** Текущее положение в Universe; `currentNav` — пустая строка, если пункт навигации не выбран. */
export type UniverseNav = {
  location: ComputedRef<UniverseLocation>;
  currentNav: ComputedRef<string>;
  professionalHref: ComputedRef<string>;
};
