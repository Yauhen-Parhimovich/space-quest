import { createRouter } from 'vue-router';
import type { Router, RouterHistory } from 'vue-router';

import { routes } from './routes.ts';

/** Роутер Space; история передаётся снаружи (web в приложении, memory в тестах). */
export function createSpaceRouter(history: RouterHistory): Router {
  return createRouter({
    history,
    routes,
    scrollBehavior: () => ({ top: 0 }),
  });
}
