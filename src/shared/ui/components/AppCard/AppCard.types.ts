import type { CardVariant } from '@shared/ui/model';

export type AppCardProps = {
  variant?: CardVariant;
  tag?: 'article' | 'div' | 'li' | 'section';
  interactive?: boolean;
};

export type AppCardSlots = { default(): unknown; header?(): unknown; footer?(): unknown };
