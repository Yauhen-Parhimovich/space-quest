export type AppErrorStateProps = {
  title?: string;
  description?: string;
  /** Показывает кнопку повтора, которая эмитит `retry`. */
  retryable?: boolean;
  retryLabel?: string;
};

export type AppErrorStateEmits = { retry: [] };
