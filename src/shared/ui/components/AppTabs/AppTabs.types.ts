import type { TabItem } from '@shared/ui/model';

export type AppTabsProps = {
  tabs: readonly TabItem[];
  /** Accessible name of the tab list. */
  label: string;
};

export type AppTabsSlots = { default(props: { activeId: string }): unknown };
