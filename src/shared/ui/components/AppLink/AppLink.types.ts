export type AppLinkProps = {
  href: string;
  /** Принудительно открывает в новой вкладке; абсолютные `http(s)` URL и так открываются в ней. */
  external?: boolean;
  accent?: boolean;
  /** Ссылка стоит отдельно, не внутри текста: на узком экране зона нажатия 44 px. */
  standalone?: boolean;
  externalLabel?: string;
};

export type AppLinkSlots = { default(): unknown };
