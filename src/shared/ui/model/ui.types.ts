import type { IconName } from './ui.enums.ts';

/** Одна вкладка `AppTabs`; `id` служит и значением deep-link (`#id`). */
export type TabItem = {
  id: string;
  label: string;
};

/** Пункт `AppNavRail`. `icon` — декоративная иконка, скрытая от вспомогательных технологий. */
export type NavItem = {
  id: string;
  label: string;
  href: string;
  icon?: IconName;
};

/** Семантический уровень заголовка секции; визуальный размер от него не зависит. */
export type HeadingLevel = 2 | 3 | 4;
