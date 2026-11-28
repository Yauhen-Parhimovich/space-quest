/** One tab of `AppTabs`; `id` doubles as the deep-link value (`#id`). */
export type TabItem = {
  id: string;
  label: string;
};

/** One entry of `AppNavRail`. `glyph` is a decorative symbol, hidden from assistive tech. */
export type NavItem = {
  id: string;
  label: string;
  href: string;
  glyph?: string;
};

/** Semantic heading level for section headers; the visual size does not depend on it. */
export type HeadingLevel = 2 | 3 | 4;
