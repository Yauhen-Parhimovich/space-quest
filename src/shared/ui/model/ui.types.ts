/** Одна вкладка `AppTabs`; `id` служит и значением deep-link (`#id`). */
export type TabItem = {
  id: string;
  label: string;
};

/** Пункт `AppNavRail`. `glyph` — декоративный символ, скрытый от вспомогательных технологий. */
export type NavItem = {
  id: string;
  label: string;
  href: string;
  glyph?: string;
};

/** Семантический уровень заголовка секции; визуальный размер от него не зависит. */
export type HeadingLevel = 2 | 3 | 4;
