import * as v from 'valibot'

import { Locale } from './enums.ts'

export const DEFAULT_LOCALE = Locale.Ru satisfies Locale

export const LocaleSchema = v.enum(Locale)
