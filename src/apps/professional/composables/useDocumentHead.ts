/**
 * Head документа для активной локали: `lang`/`dir`, canonical, hreflang-альтернативы и шаблон
 * заголовка. Общий для `app.vue` и `error.vue` — Nuxt рендерит страницу ошибки вместо приложения.
 */
export function useDocumentHead(): void {
  const localeHead = useLocaleHead();

  useHead(() => ({
    htmlAttrs: localeHead.value.htmlAttrs,
    link: localeHead.value.link,
    meta: localeHead.value.meta,
    titleTemplate: (title?: string) =>
      title === undefined || title === '' ? 'Dev Quest' : `${title} · Dev Quest`,
  }));
}
