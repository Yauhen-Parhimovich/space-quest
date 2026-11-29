import { computed } from 'vue';
import type { MaybeRefOrGetter } from 'vue';

/** Размер карточек, которые `npm run og:generate` рендерит в `public/og/<locale>.png`. */
const ogImageSize = { width: 1200, height: 630 };

/** Заголовок, описание, их Open Graph / Twitter-аналоги и карточка для шеринга текущей локали. */
export function usePageSeo(
  title: MaybeRefOrGetter<string>,
  description: MaybeRefOrGetter<string>,
): void {
  const { locale } = useI18n();
  const { siteUrl } = useRuntimeConfig().public;
  const ogImage = computed(() => new URL(`/og/${locale.value}.png`, siteUrl).href);

  useSeoMeta({
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogType: 'website',
    ogSiteName: 'Dev Quest',
    ogImage,
    ogImageWidth: ogImageSize.width,
    ogImageHeight: ogImageSize.height,
    ogImageAlt: title,
    twitterCard: 'summary_large_image',
  });
}
