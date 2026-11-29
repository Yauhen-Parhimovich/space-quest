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
      meta: [{ name: 'theme-color', content: tokens.color.bg.base }],
    },
  },
  runtimeConfig: {
    public: {
      /** Точка входа приложения Universe; переопределяется `NUXT_PUBLIC_UNIVERSE_URL`. */
      universeUrl: '/universe/',
      /**
       * Показывать ли ссылки в Universe; пока она не готова — выключено.
       * Включается `NUXT_PUBLIC_UNIVERSE_ENABLED=true` на этапе сборки.
       */
      universeEnabled: false,
      /** Абсолютный origin для карточек шеринга; простой конфиг не тянет рантайм site-config в entry. */
      siteUrl,
    },
  },
  nitro: {
    // Без автоопределения хостинга (на Vercel был бы `vercel-static` с выводом в `.vercel/output`):
    // сборка всегда в `.output/public`, его и раздаёт `vercel.json`.
    preset: 'static',
    // Universe — отдельная сборка, которая деплоится рядом с этой.
    prerender: { ignore: ['/universe'] },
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
