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

/** Стороны появления `AppDialog`: окно по центру или лист, прижатый к нижнему краю. */
export const DialogPlacement = { CENTER: 'center', BOTTOM: 'bottom' } as const;
export type DialogPlacement = ValueOf<typeof DialogPlacement>;

/** Иконки набора `AppIcon`; разделы Professional и Space называются так же, как их иконки. */
export const IconName = {
  HOME: 'home',
  PROJECTS: 'projects',
  EXPERTISE: 'expertise',
  EXPERIENCE: 'experience',
  LAB: 'lab',
  ABOUT: 'about',
  RESUME: 'resume',
  CONTACT: 'contact',
  MORE: 'more',
  MENU: 'menu',
  CLOSE: 'close',
  SPACE: 'space',
  GLOBE: 'globe',
  CHEVRON: 'chevron',
  GALAXY: 'galaxy',
  STATION: 'station',
  TERMINAL: 'terminal',
  JOURNAL: 'journal',
  SHIP: 'ship',
  ARCHITECTURE: 'architecture',
  SOUND: 'sound',
  GRAPHICS: 'graphics',
  EXTERNAL: 'external',
} as const;
export type IconName = ValueOf<typeof IconName>;

/** Результат последней попытки копирования в `AppCopyButton`. */
export const CopyStatus = { IDLE: 'idle', COPIED: 'copied', FAILED: 'failed' } as const;
export type CopyStatus = ValueOf<typeof CopyStatus>;
