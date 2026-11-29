import type { HeadingLevel } from '@shared/ui/model';

export type AppSectionHeaderProps = {
  title: string;
  eyebrow?: string;
  lead?: string;
  level?: HeadingLevel;
  /** Позволяет секции сослаться на свой заголовок: `<section :aria-labelledby="headingId">`. */
  headingId?: string;
};

export type AppSectionHeaderSlots = { action?(): unknown };
