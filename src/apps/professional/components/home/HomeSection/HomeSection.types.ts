export type HomeSectionProps = {
  headingId: string;
  eyebrow: string;
  title: string;
  lead?: string;
  /** Localized path of the full section. */
  moreTo: string;
  moreLabel: string;
};

export type HomeSectionSlots = { default(): unknown };
