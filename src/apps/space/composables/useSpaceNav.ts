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
import { useSpaceContext } from './useSpaceContext.ts';
import type { SpaceLocation, SpaceNav } from '../model';

/** Текущее положение в Space и связанная с ним точка Professional. */
export function useSpaceNav(): SpaceNav {
  const route = useRoute();
  const { content, locale, professionalUrl } = useSpaceContext();

  const location = computed<SpaceLocation>(() => ({
    name: checkRouteName(route.name) ? route.name : RouteName.NOT_FOUND,
    id: getRouteParam(route.params['id']),
  }));

  const currentNav = computed(() => getNavRouteName(location.value.name) ?? '');

  const professionalHref = computed(() =>
    buildProfessionalUrl(professionalUrl, locale, getProfessionalPath(location.value, content)),
  );

  return { location, currentNav, professionalHref };
}
