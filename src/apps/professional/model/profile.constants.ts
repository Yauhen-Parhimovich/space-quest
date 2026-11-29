import { Locale } from '@modules/content';

/** Скачиваемое резюме каждой локали, раздаётся из `public/cv`. */
export const RESUME_PDF_PATHS = {
  [Locale.RU]: '/cv/yauhen-parhimovich-cv-ru.pdf',
  [Locale.EN]: '/cv/yauhen-parhimovich-cv-en.pdf',
} as const;
