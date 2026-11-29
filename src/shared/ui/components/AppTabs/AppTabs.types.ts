import type { TabItem } from '@shared/ui/model';

export type AppTabsProps = {
  tabs: readonly TabItem[];
  /** Доступное имя списка вкладок. */
  label: string;
};

export type AppTabsSlots = { default(props: { activeId: string }): unknown };
