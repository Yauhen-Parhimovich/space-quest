export type AppCopyButtonProps = {
  /** Text placed on the clipboard. */
  value: string;
  label?: string;
  copiedLabel?: string;
  failedLabel?: string;
  /** Milliseconds before the button returns to its idle label. */
  resetAfter?: number;
};

export type AppCopyButtonEmits = { copied: []; failed: [error: unknown] };
