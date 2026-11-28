import * as v from 'valibot'

/** Locales the public content is authored in. RU is primary; EN routes exist from day one. */
export const LOCALES = ['ru', 'en'] as const
export const DEFAULT_LOCALE = 'ru' satisfies Locale

export const LocaleSchema = v.picklist(LOCALES)
export type Locale = v.InferOutput<typeof LocaleSchema>
