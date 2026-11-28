import type { ButtonSize, ButtonVariant } from '@shared/ui';

export type ButtonLinkProps = {
  /** Localized app path. */
  to: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconOnly?: boolean;
};

export type ButtonLinkSlots = { default(): unknown };
