import { computed } from 'vue';
import type { ComputedRef } from 'vue';

import type { NavItem } from '@shared/ui';

import {
  BAR_SECTIONS,
  getSectionFromRouteName,
  getSectionPath,
  MORE_SECTIONS,
  RAIL_SECTIONS,
} from '../model';
import type { Section } from '../model';

type ShellNav = {
  currentSection: ComputedRef<Section | undefined>;
  railItems: ComputedRef<NavItem[]>;
  barItems: ComputedRef<NavItem[]>;
  moreItems: ComputedRef<NavItem[]>;
  getLocalizedPath: (section: Section) => string;
};

/** Локализованная навигация оболочки: пункты рейла, нижней панели и листа «Ещё», активный раздел и ссылки разделов. */
export function useShellNav(): ShellNav {
  const { t } = useI18n();
  const localePath = useLocalePath();
  const getRouteBaseName = useRouteBaseName();
  const route = useRoute();

  const currentSection = computed(() => {
    const routeName = getRouteBaseName(route);
    return getSectionFromRouteName(typeof routeName === 'string' ? routeName : undefined);
  });

  const railItems = computed(() => RAIL_SECTIONS.map(toNavItem));
  const barItems = computed(() => BAR_SECTIONS.map(toNavItem));
  const moreItems = computed(() => MORE_SECTIONS.map(toNavItem));

  /** Иконка раздела называется так же, как сам раздел. */
  function toNavItem(section: Section): NavItem {
    return {
      id: section,
      label: t(`nav.${section}`),
      href: getLocalizedPath(section),
      icon: section,
    };
  }

  function getLocalizedPath(section: Section): string {
    return localePath(getSectionPath(section));
  }

  return { currentSection, railItems, barItems, moreItems, getLocalizedPath };
}
