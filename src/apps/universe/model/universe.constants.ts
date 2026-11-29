import { ProfessionalSection } from '@modules/content';

import { RouteName } from './universe.enums.ts';
import type { NavRoute, NavRouteName, PlannedRoute } from './universe.types.ts';

/** Professional деплоится в корень, Universe — рядом, в `/universe/`. */
export const PROFESSIONAL_URL = '/';

export const NAV_ROUTES: readonly NavRoute[] = [
  { name: RouteName.GALAXY, path: '/', glyph: '◎' },
  { name: RouteName.STATION, path: '/station', glyph: '◇' },
  { name: RouteName.TERMINAL, path: '/terminal', glyph: '⌘' },
  { name: RouteName.JOURNAL, path: '/journal', glyph: '▤' },
  { name: RouteName.SHIP, path: '/ship', glyph: '✧' },
  { name: RouteName.ARCHITECTURE, path: '/architecture', glyph: '◈' },
];

export const PLANNED_ROUTES: readonly PlannedRoute[] = [
  { name: RouteName.STATION, path: '/station' },
  { name: RouteName.STATION_ENGINEERING, path: '/station/engineering' },
  { name: RouteName.STATION_CREATIVE, path: '/station/creative' },
  { name: RouteName.TERMINAL, path: '/terminal' },
  { name: RouteName.JOURNAL, path: '/journal' },
  { name: RouteName.SHIP, path: '/ship' },
  { name: RouteName.ARCHITECTURE, path: '/architecture' },
];

/** Пункт навигации, к которому относится экран: сектор и миссия — часть карты галактики. */
export const NAV_BY_ROUTE: Record<RouteName, NavRouteName | undefined> = {
  [RouteName.GALAXY]: RouteName.GALAXY,
  [RouteName.SECTOR]: RouteName.GALAXY,
  [RouteName.MISSION]: RouteName.GALAXY,
  [RouteName.STATION]: RouteName.STATION,
  [RouteName.STATION_ENGINEERING]: RouteName.STATION,
  [RouteName.STATION_CREATIVE]: RouteName.STATION,
  [RouteName.TERMINAL]: RouteName.TERMINAL,
  [RouteName.JOURNAL]: RouteName.JOURNAL,
  [RouteName.SHIP]: RouteName.SHIP,
  [RouteName.ARCHITECTURE]: RouteName.ARCHITECTURE,
  [RouteName.NOT_FOUND]: undefined,
};

/** Раздел Professional для экранов без смыслового ID; сектор и миссия решаются по контенту. */
export const PROFESSIONAL_SECTION_BY_ROUTE: Record<RouteName, ProfessionalSection> = {
  [RouteName.GALAXY]: ProfessionalSection.HOME,
  [RouteName.SECTOR]: ProfessionalSection.HOME,
  [RouteName.MISSION]: ProfessionalSection.PROJECTS,
  [RouteName.STATION]: ProfessionalSection.LAB,
  [RouteName.STATION_ENGINEERING]: ProfessionalSection.LAB,
  [RouteName.STATION_CREATIVE]: ProfessionalSection.LAB,
  [RouteName.TERMINAL]: ProfessionalSection.HOME,
  [RouteName.JOURNAL]: ProfessionalSection.HOME,
  [RouteName.SHIP]: ProfessionalSection.HOME,
  [RouteName.ARCHITECTURE]: ProfessionalSection.ABOUT,
  [RouteName.NOT_FOUND]: ProfessionalSection.HOME,
};
