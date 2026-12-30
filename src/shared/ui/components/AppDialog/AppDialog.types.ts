import type { DialogPlacement } from '@shared/ui/model';

export type AppDialogProps = {
  title: string;
  description?: string;
  /** Надзаголовок над названием. */
  eyebrow?: string;
  /** Фокус при открытии — на названии, а не на кнопке закрытия: для окон, которые открылись сами. */
  focusTitle?: boolean;
  closeLabel?: string;
  /** `bottom` — лист у нижнего края; закрывается ещё и свайпом вниз за шапку. */
  placement?: DialogPlacement;
};

export type AppDialogSlots = { default(): unknown; footer?(): unknown };
