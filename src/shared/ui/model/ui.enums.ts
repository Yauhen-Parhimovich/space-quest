/**
 * Closed value sets of the UI kit, as const-object enums (`erasableSyntaxOnly` rules out
 * TypeScript `enum`). Each enum is both a value (`ButtonVariant.PRIMARY`) and a union type.
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Visual weight of a button: one primary action per view, secondary and quiet for the rest. */
export const ButtonVariant = {
  PRIMARY: 'primary',
  SECONDARY: 'secondary',
  QUIET: 'quiet',
} as const;
export type ButtonVariant = ValueOf<typeof ButtonVariant>;

export const ButtonSize = { MD: 'md', SM: 'sm' } as const;
export type ButtonSize = ValueOf<typeof ButtonSize>;

/** Native button types; `button` by default so a button never submits a form by accident. */
export const ButtonType = { BUTTON: 'button', SUBMIT: 'submit', RESET: 'reset' } as const;
export type ButtonType = ValueOf<typeof ButtonType>;

/** Color tone of tags and status badges. */
export const Tone = {
  NEUTRAL: 'neutral',
  ACCENT: 'accent',
  SUCCESS: 'success',
  PLANNED: 'planned',
  DANGER: 'danger',
} as const;
export type Tone = ValueOf<typeof Tone>;

/** `featured` — large story card with a gradient surface; `compact` — dense catalog card. */
export const CardVariant = { FEATURED: 'featured', COMPACT: 'compact' } as const;
export type CardVariant = ValueOf<typeof CardVariant>;

export const SkeletonShape = { TEXT: 'text', BLOCK: 'block', CIRCLE: 'circle' } as const;
export type SkeletonShape = ValueOf<typeof SkeletonShape>;

export const TooltipPlacement = { TOP: 'top', BOTTOM: 'bottom' } as const;
export type TooltipPlacement = ValueOf<typeof TooltipPlacement>;

/** Result of the last copy attempt in `AppCopyButton`. */
export const CopyStatus = { IDLE: 'idle', COPIED: 'copied', FAILED: 'failed' } as const;
export type CopyStatus = ValueOf<typeof CopyStatus>;
