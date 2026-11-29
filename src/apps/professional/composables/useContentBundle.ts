import type { AsyncData, NuxtError } from '#app';

import { loadContentBundle } from '@modules/content';
import type { ContentBundle } from '@modules/content';

/** Публичный контент активной локали; перезапрашивается при смене локали, встроен в payload SSG. */
export function useContentBundle(): AsyncData<ContentBundle | undefined, NuxtError | undefined> {
  const { locale } = useI18n();

  return useAsyncData(
    () => `content-${locale.value}`,
    () => loadContentBundle(locale.value),
  );
}
