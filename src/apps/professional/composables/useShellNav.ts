import { computed } from 'vue';
import type { ComputedRef } from 'vue';

import type { NavItem } from '@shared/ui';

import { getSectionFromRouteName, getSectionPath, RAIL_SECTIONS } from '../model';
import type { Section } from '../model';

type ShellNav = {
  currentSection: ComputedRef<Section | undefined>;
  railItems: ComputedRef<NavItem[]>;
  getLocalizedPath: (section: Section) => string;
};

/** Localized navigation of the shell: rail entries, the active section and section links. */
export function useShellNav(): ShellNav {
  const { t } = useI18n();
  const localePath = useLocalePath();
  const getRouteBaseName = useRouteBaseName();
  const route = useRoute();

  const currentSection = computed(() => {
    const routeName = getRouteBaseName(route);
    return getSectionFromRouteName(typeof routeName === 'string' ? routeName : undefined);
  });

  const railItems = computed<NavItem[]>(() =>
    RAIL_SECTIONS.map(({ section, glyph }) => ({
      id: section,
      label: t(`nav.${section}`),
      href: getLocalizedPath(section),
      glyph,
    })),
  );

  function getLocalizedPath(section: Section): string {
    return localePath(getSectionPath(section));
  }

  return { currentSection, railItems, getLocalizedPath };
}
