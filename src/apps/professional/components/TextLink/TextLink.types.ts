export type TextLinkProps = {
  /** Локализованный путь приложения. */
  to: string;
  /** Ссылка стоит отдельно, не внутри текста (см. `AppLink`). */
  standalone?: boolean;
};

export type TextLinkSlots = { default(): unknown };
