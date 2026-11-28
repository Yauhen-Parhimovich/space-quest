/**
 * Closed value sets of the Professional shell, as const-object enums (`erasableSyntaxOnly` rules
 * out TypeScript `enum`).
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Top-level sections of the portfolio; each value is also the first route segment and i18n key. */
export const Section = {
  HOME: 'home',
  PROJECTS: 'projects',
  EXPERTISE: 'expertise',
  EXPERIENCE: 'experience',
  LAB: 'lab',
  ABOUT: 'about',
  RESUME: 'resume',
  CONTACT: 'contact',
} as const;
export type Section = ValueOf<typeof Section>;
