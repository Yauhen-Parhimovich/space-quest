import { computed } from 'vue';
import { useRoute } from 'vue-router';

import {
  buildProfessionalUrl,
  checkRouteName,
  getNavRouteName,
  getProfessionalPath,
  getRouteParam,
  RouteName,
} from '../model';
import { useUniverseContext } from './useUniverseContext.ts';
import type { UniverseLocation, UniverseNav } from '../model';

/** Текущее положение в Universe и связанная с ним точка Professional. */
export function useUniverseNav(): UniverseNav {
  const route = useRoute();
  const { content, locale, professionalUrl } = useUniverseContext();

  const location = computed<UniverseLocation>(() => ({
    name: checkRouteName(route.name) ? route.name : RouteName.NOT_FOUND,
    id: getRouteParam(route.params['id']),
  }));

  const currentNav = computed(() => getNavRouteName(location.value.name) ?? '');

  const professionalHref = computed(() =>
    buildProfessionalUrl(professionalUrl, locale, getProfessionalPath(location.value, content)),
  );

  return { location, currentNav, professionalHref };
}
