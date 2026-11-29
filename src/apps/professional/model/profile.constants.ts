import { Locale } from '@modules/content';

/** Downloadable CV of each locale, served from `public/cv`. */
export const RESUME_PDF_PATHS = {
  [Locale.RU]: '/cv/yauhen-parhimovich-cv-ru.pdf',
  [Locale.EN]: '/cv/yauhen-parhimovich-cv-en.pdf',
} as const;
