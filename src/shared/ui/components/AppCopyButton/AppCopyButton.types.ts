export type AppCopyButtonProps = {
  /** Текст, помещаемый в буфер обмена. */
  value: string;
  label?: string;
  copiedLabel?: string;
  failedLabel?: string;
  /** Миллисекунды до возврата кнопки к исходной подписи. */
  resetAfter?: number;
};

export type AppCopyButtonEmits = { copied: []; failed: [error: unknown] };
