import { computed } from 'vue';

import { getSectionPath, Section } from '../model';
import type { JsonLdDocument, JsonLdPage } from '../model';

/**
 * Разметка schema.org текущей страницы. `path` — путь без префикса локали; пока контента нет,
 * `build` возвращает `undefined` и тег не выводится.
 */
export function useJsonLd(
  path: string,
  build: (page: JsonLdPage) => JsonLdDocument | undefined,
): void {
  const { locale } = useI18n();
  const localePath = useLocalePath();
  const { siteUrl } = useRuntimeConfig().public;

  const document = computed(() =>
    build({
      homeUrl: getAbsoluteUrl(getSectionPath(Section.HOME)),
      url: getAbsoluteUrl(path),
      locale: locale.value,
    }),
  );

  function getAbsoluteUrl(target: string): string {
    return new URL(localePath(target), siteUrl).href;
  }

  useHead(() => ({
    script:
      document.value === undefined
        ? []
        : [
            {
              key: 'json-ld',
              type: 'application/ld+json',
              innerHTML: JSON.stringify(document.value),
            },
          ],
  }));
}
