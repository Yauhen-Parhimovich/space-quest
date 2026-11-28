export type AppErrorStateProps = {
  title?: string;
  description?: string;
  /** Shows a retry button that emits `retry`. */
  retryable?: boolean;
  retryLabel?: string;
};

export type AppErrorStateEmits = { retry: [] };
