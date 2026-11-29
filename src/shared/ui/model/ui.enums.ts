/**
 * Закрытые наборы значений UI-кита в виде const-object enum (`erasableSyntaxOnly` запрещает
 * TypeScript `enum`). Каждый enum — и значение (`ButtonVariant.PRIMARY`), и union-тип.
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Визуальный вес кнопки: одно основное действие на экран, остальные — secondary и quiet. */
export const ButtonVariant = {
  PRIMARY: 'primary',
  SECONDARY: 'secondary',
  QUIET: 'quiet',
} as const;
export type ButtonVariant = ValueOf<typeof ButtonVariant>;

export const ButtonSize = { MD: 'md', SM: 'sm' } as const;
export type ButtonSize = ValueOf<typeof ButtonSize>;

/** Нативные типы кнопки; по умолчанию `button`, чтобы кнопка случайно не отправляла форму. */
export const ButtonType = { BUTTON: 'button', SUBMIT: 'submit', RESET: 'reset' } as const;
export type ButtonType = ValueOf<typeof ButtonType>;

/** Цветовой тон тегов и бейджей статуса. */
export const Tone = {
  NEUTRAL: 'neutral',
  ACCENT: 'accent',
  SUCCESS: 'success',
  PLANNED: 'planned',
  DANGER: 'danger',
} as const;
export type Tone = ValueOf<typeof Tone>;

/** `featured` — крупная карточка-история с градиентом; `compact` — плотная карточка каталога. */
export const CardVariant = { FEATURED: 'featured', COMPACT: 'compact' } as const;
export type CardVariant = ValueOf<typeof CardVariant>;

export const SkeletonShape = { TEXT: 'text', BLOCK: 'block', CIRCLE: 'circle' } as const;
export type SkeletonShape = ValueOf<typeof SkeletonShape>;

export const TooltipPlacement = { TOP: 'top', BOTTOM: 'bottom' } as const;
export type TooltipPlacement = ValueOf<typeof TooltipPlacement>;

/** Результат последней попытки копирования в `AppCopyButton`. */
export const CopyStatus = { IDLE: 'idle', COPIED: 'copied', FAILED: 'failed' } as const;
export type CopyStatus = ValueOf<typeof CopyStatus>;
