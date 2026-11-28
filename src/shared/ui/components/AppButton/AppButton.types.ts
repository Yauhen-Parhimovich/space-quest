import type { ButtonSize, ButtonType, ButtonVariant } from '@shared/ui/model';

export type AppButtonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  type?: ButtonType;
  /** Renders a link styled as a button; a disabled link loses its `href`. */
  href?: string;
  disabled?: boolean;
  loading?: boolean;
  /** Square button for a single glyph; give it an accessible name via `aria-label`. */
  iconOnly?: boolean;
};

export type AppButtonSlots = { default(): unknown };
