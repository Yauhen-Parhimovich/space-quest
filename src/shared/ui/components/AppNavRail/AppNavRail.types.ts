import type { NavItem } from '@shared/ui/model';

export type AppNavRailProps = {
  items: readonly NavItem[];
  currentId?: string;
  label?: string;
  compact?: boolean;
};

export type AppNavRailSlots = {
  brand?(): unknown;
  footer?(): unknown;
  link?(props: { item: NavItem; current: boolean; linkClass: string }): unknown;
};
