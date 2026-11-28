import type { AsyncData, NuxtError } from '#app';

import { loadContentBundle } from '@modules/content';
import type { ContentBundle } from '@modules/content';

/** Public content of the active locale; refetched when the locale changes, embedded in the SSG payload. */
export function useContentBundle(): AsyncData<ContentBundle | undefined, NuxtError | undefined> {
  const { locale } = useI18n();

  return useAsyncData(
    () => `content-${locale.value}`,
    () => loadContentBundle(locale.value),
  );
}
