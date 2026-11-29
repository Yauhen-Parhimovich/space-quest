/**
 * Закрытые наборы значений оболочки Professional в виде const-object enum (`erasableSyntaxOnly`
 * исключает TypeScript `enum`).
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Разделы верхнего уровня портфолио; значение — ещё и первый сегмент маршрута и ключ i18n. */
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
