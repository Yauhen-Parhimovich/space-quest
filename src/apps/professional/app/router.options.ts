import type { RouterConfig } from 'nuxt/schema';

/**
 * Прокрутка между маршрутами: назад/вперёд восстанавливает сохранённую позицию, новая страница
 * начинается сверху, а смена только query или hash на той же странице (фильтры каталога, слои
 * кейса) сохраняет позицию — эти hash выбирают вкладки, а не являются якорями.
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
