import type { HeadingLevel } from '@shared/ui/model';

export type AppSectionHeaderProps = {
  title: string;
  eyebrow?: string;
  lead?: string;
  level?: HeadingLevel;
  /** Lets the section reference its heading: `<section :aria-labelledby="headingId">`. */
  headingId?: string;
};

export type AppSectionHeaderSlots = { action?(): unknown };
