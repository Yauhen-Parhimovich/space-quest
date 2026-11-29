export type AppLinkProps = {
  href: string;
  /** Принудительно открывает в новой вкладке; абсолютные `http(s)` URL и так открываются в ней. */
  external?: boolean;
  accent?: boolean;
  externalLabel?: string;
};

export type AppLinkSlots = { default(): unknown };
