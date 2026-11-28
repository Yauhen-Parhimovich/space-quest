import type { RouterConfig } from 'nuxt/schema';

/**
 * Scrolling between routes: back/forward restores the saved position, a new page starts at the top,
 * and a change of only the query or hash on the same page (catalogue filters, case layers) keeps
 * the position — those hashes select tabs, they are not anchors.
 */
const routerOptions: RouterConfig = {
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    if (to.path === from.path) {
      return false;
    }
    return { top: 0 };
  },
};

export default routerOptions;
