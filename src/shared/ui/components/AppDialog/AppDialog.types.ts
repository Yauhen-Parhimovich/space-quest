export type AppDialogProps = {
  title: string;
  description?: string;
  closeLabel?: string;
};

export type AppDialogSlots = { default(): unknown; footer?(): unknown };
