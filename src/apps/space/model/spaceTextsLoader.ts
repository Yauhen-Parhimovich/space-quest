import type { Locale } from '@modules/content';

import type { SpaceTexts } from './space.types.ts';

/** Словарь каждой локали — отдельный ленивый чанк, как контент: в главный бандл Space он не входит. */
const textsLoaders = {
  ru: async () => (await import('./spaceTextsRu.constants.ts')).SPACE_TEXTS_RU,
  en: async () => (await import('./spaceTextsEn.constants.ts')).SPACE_TEXTS_EN,
} satisfies Record<Locale, () => Promise<SpaceTexts>>;

/** Загружает тексты интерфейса Space для `locale`. */
export async function loadSpaceTexts(locale: Locale): Promise<SpaceTexts> {
  return textsLoaders[locale]();
}
