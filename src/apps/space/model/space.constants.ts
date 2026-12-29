import { IconName } from '@shared/ui/model';
import { ProfessionalSection } from '@modules/content';

import { RouteName } from './space.enums.ts';
import type { NavRoute, NavRouteName } from './space.types.ts';

/** Professional деплоится в корень, Space — рядом, в `/space/`. */
export const PROFESSIONAL_URL = '/';

/** Разделы Space; `inMore` — на телефоне раздел живёт в листе «Ещё», а не в таб-баре (10.D6). */
export const NAV_ROUTES: readonly NavRoute[] = [
  { name: RouteName.GALAXY, path: '/', icon: IconName.GALAXY, inMore: false },
  { name: RouteName.STATION, path: '/station', icon: IconName.STATION, inMore: false },
  { name: RouteName.TERMINAL, path: '/terminal', icon: IconName.TERMINAL, inMore: true },
  { name: RouteName.JOURNAL, path: '/journal', icon: IconName.JOURNAL, inMore: false },
  { name: RouteName.SHIP, path: '/ship', icon: IconName.SHIP, inMore: false },
  {
    name: RouteName.ARCHITECTURE,
    path: '/architecture',
    icon: IconName.ARCHITECTURE,
    inMore: true,
  },
];

/** Пункт навигации, к которому относится экран: сектор и миссия — часть карты галактики. */
export const NAV_BY_ROUTE: Record<RouteName, NavRouteName | undefined> = {
  [RouteName.GALAXY]: RouteName.GALAXY,
  [RouteName.SECTOR]: RouteName.GALAXY,
  [RouteName.MISSION]: RouteName.GALAXY,
  [RouteName.STATION]: RouteName.STATION,
  [RouteName.STATION_ENGINEERING]: RouteName.STATION,
  [RouteName.STATION_CREATIVE]: RouteName.STATION,
  [RouteName.STATION_LAB]: RouteName.STATION,
  [RouteName.TERMINAL]: RouteName.TERMINAL,
  [RouteName.JOURNAL]: RouteName.JOURNAL,
  [RouteName.SUMMARY]: RouteName.JOURNAL,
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
  [RouteName.STATION_LAB]: ProfessionalSection.LAB,
  [RouteName.TERMINAL]: ProfessionalSection.HOME,
  [RouteName.JOURNAL]: ProfessionalSection.HOME,
  [RouteName.SUMMARY]: ProfessionalSection.HOME,
  [RouteName.SHIP]: ProfessionalSection.HOME,
  [RouteName.ARCHITECTURE]: ProfessionalSection.ABOUT,
  [RouteName.NOT_FOUND]: ProfessionalSection.HOME,
};

/**
 * Экраны с движком сцены (перелёт по карте, полёт корабля): движок настраивается при открытии,
 * поэтому при смене режима в HUD экран пересоздаётся. Остальные экраны следят за режимом через
 * `useRenderSettings` и не теряют своё состояние.
 */
export const SCENE_ROUTES: ReadonlySet<RouteName> = new Set([
  RouteName.GALAXY,
  RouteName.SECTOR,
  RouteName.SHIP,
]);
