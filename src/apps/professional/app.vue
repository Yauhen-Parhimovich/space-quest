<template>
  <nuxt-layout>
    <nuxt-page />
  </nuxt-layout>
</template>

<script setup lang="ts">
/** Root: `lang`/`dir`, canonical and hreflang alternates come from the active i18n locale. */
const localeHead = useLocaleHead();

useHead(() => ({
  htmlAttrs: localeHead.value.htmlAttrs,
  link: localeHead.value.link,
  meta: localeHead.value.meta,
  titleTemplate: (title?: string) => (title ? `${title} · Dev Quest` : 'Dev Quest'),
}));
</script>
