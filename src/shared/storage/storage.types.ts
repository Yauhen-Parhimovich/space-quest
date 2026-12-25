/** Часть `Storage`, которой пользуется безопасное хранилище; в тестах подменяется. */
export type BrowserStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export type SafeStorageOptions<T> = {
  /** Как записать значение; по умолчанию `JSON.stringify`. */
  serialize?: (value: T) => string;
  /** Хранилище; по умолчанию `localStorage`, если браузер его даёт. */
  storage?: BrowserStorage | undefined;
};

/** Значение под одним ключом; операции не бросают, неудача записи — `false`. */
export type SafeStorage<T> = {
  load: () => T;
  save: (value: T) => boolean;
  clear: () => boolean;
};
