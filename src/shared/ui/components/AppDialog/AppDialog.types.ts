import type { DialogPlacement } from '@shared/ui/model';

export type AppDialogProps = {
  title: string;
  description?: string;
  closeLabel?: string;
  /** `bottom` — лист у нижнего края; закрывается ещё и свайпом вниз за шапку. */
  placement?: DialogPlacement;
};

export type AppDialogSlots = { default(): unknown; footer?(): unknown };
