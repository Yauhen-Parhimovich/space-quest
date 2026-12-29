import process from 'node:process';

import { alias } from '../../../aliases.ts';
import { vueCompilerOptions } from '../../../vueCompiler.ts';
import { tokens } from '../../shared/tokens';

const strictCompilerOptions = {
  noUncheckedIndexedAccess: true,
  exactOptionalPropertyTypes: true,
  noImplicitOverride: true,
  noImplicitReturns: true,
  noFallthroughCasesInSwitch: true,
  noPropertyAccessFromIndexSignature: true,
  noUnusedLocals: true,
  noUnusedParameters: true,
  verbatimModuleSyntax: true,
  allowImportingTsExtensions: true,
};

/**
 * Публичный origin сайта: `NUXT_SITE_URL`, иначе продакшен-домен проекта Vercel
 * (системная переменная сборки), иначе локальный адрес.
 */
const vercelHost = process.env['VERCEL_PROJECT_PRODUCTION_URL'];
const siteUrl =
  process.env['NUXT_SITE_URL'] ??
  (vercelHost === undefined ? 'http://localhost:3000' : `https://${vercelHost}`);

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  srcDir: '.',
  alias,
  modules: ['@nuxtjs/i18n', '@nuxtjs/robots', '@nuxtjs/sitemap'],
  // Компоненты и композаблы приложения импортируются явно (стиль кода, knip); композаблы Nuxt и
  // модулей (useI18n, useHead, …) остаются автоимпортом.
  components: { dirs: [] },
  imports: { scan: false },
  devtools: { enabled: true },
  ssr: true,
  vue: { compilerOptions: vueCompilerOptions },
  css: [`${alias['@shared']}/ui/styles/global.css`],
  app: {
    head: {
      // `cover` включает `env(safe-area-inset-*)`: нижняя панель стоит над полосой системного жеста.
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
      meta: [{ name: 'theme-color', content: tokens.color.bg.base }],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
  runtimeConfig: {
    public: {
      /** Точка входа приложения Space; переопределяется `NUXT_PUBLIC_SPACE_URL`. */
      spaceUrl: '/space/',
      /**
       * Показывать ли ссылки в Space (портал, шапка, футер, миссии кейсов). Включено с 0.3.0;
       * выключается `NUXT_PUBLIC_SPACE_ENABLED=false` на этапе сборки.
       */
      spaceEnabled: true,
      /** Абсолютный origin для карточек шеринга; простой конфиг не тянет рантайм site-config в entry. */
      siteUrl,
    },
  },
  nitro: {
    // Без автоопределения хостинга (на Vercel был бы `vercel-static` с выводом в `.vercel/output`):
    // сборка всегда в `.output/public`, его и раздаёт `vercel.json`.
    preset: 'static',
    // Space — отдельная сборка, которая деплоится рядом с этой.
    prerender: { ignore: ['/space'] },
  },
  site: {
    url: siteUrl,
    name: 'Dev Quest',
  },
  i18n: {
    baseUrl: siteUrl,
    defaultLocale: 'ru',
    strategy: 'prefix_except_default',
    detectBrowserLanguage: false,
    locales: [
      { code: 'ru', language: 'ru-RU', name: 'Русский', file: 'ru.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
    ],
  },
  typescript: {
    strict: true,
    typeCheck: false,
    tsConfig: { compilerOptions: strictCompilerOptions },
    nodeTsConfig: { compilerOptions: strictCompilerOptions },
  },
});
