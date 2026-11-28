export type AppLinkProps = {
  href: string;
  /** Forces a new tab; absolute `http(s)` URLs open in one anyway. */
  external?: boolean;
  accent?: boolean;
  externalLabel?: string;
};

export type AppLinkSlots = { default(): unknown };
