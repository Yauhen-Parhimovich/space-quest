import type { TooltipPlacement } from '@shared/ui/model';

export type AppTooltipProps = {
  text: string;
  placement?: TooltipPlacement;
};

export type AppTooltipSlots = { default(props: { describedBy: string }): unknown };
