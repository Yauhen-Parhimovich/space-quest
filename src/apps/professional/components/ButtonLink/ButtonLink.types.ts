import type { ButtonSize, ButtonVariant } from '@shared/ui';

export type ButtonLinkProps = {
  /** Локализованный путь приложения. */
  to: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconOnly?: boolean;
};

export type ButtonLinkSlots = { default(): unknown };
