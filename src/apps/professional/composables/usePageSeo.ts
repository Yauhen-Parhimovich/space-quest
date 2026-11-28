import type { MaybeRefOrGetter } from 'vue';

/** Title, description and their Open Graph / Twitter twins for the current page. */
export function usePageSeo(
  title: MaybeRefOrGetter<string>,
  description: MaybeRefOrGetter<string>,
): void {
  useSeoMeta({
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogType: 'website',
    twitterCard: 'summary',
  });
}
