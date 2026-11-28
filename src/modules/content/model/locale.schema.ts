import * as v from 'valibot';

import { Locale } from './content.enums.ts';

export const LocaleSchema = v.enum(Locale);
