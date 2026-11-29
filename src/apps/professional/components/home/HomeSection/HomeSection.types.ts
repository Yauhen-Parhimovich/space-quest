export type HomeSectionProps = {
  headingId: string;
  eyebrow: string;
  title: string;
  lead?: string;
  /** Локализованный путь полного раздела. */
  moreTo: string;
  moreLabel: string;
};

export type HomeSectionSlots = { default(): unknown };
