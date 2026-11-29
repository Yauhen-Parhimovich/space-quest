import { ContentBundleSchema } from '../model';
import { parseContent } from '../validation';
import type { ContentBundle, Locale } from '../model';

/** Генерируется `npm run content:generate`; один чанк на локаль. */
const bundleLoaders = {
  ru: async () => (await import('../generated/ru.json')).default,
  en: async () => (await import('../generated/en.json')).default,
} satisfies Record<Locale, () => Promise<unknown>>;

/** Загружает сгенерированный публичный бандл для `locale` и восстанавливает его branded-типы. */
export async function loadContentBundle(locale: Locale): Promise<ContentBundle> {
  return parseContent(
    ContentBundleSchema,
    await bundleLoaders[locale](),
    `generated/${locale}.json`,
  );
}
