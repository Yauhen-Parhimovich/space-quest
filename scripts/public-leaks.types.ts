export type LeakRule = {
  name: string;
  /** Обязателен флаг `g`: ищутся все вхождения. */
  pattern: RegExp;
};

export type Leak = {
  rule: string;
  excerpt: string;
};
