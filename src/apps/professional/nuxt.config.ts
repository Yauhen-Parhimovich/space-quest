import process from 'node:process';

import { alias } from '../../../aliases.ts';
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

/** Public origin of the site; the production value is set in the deploy environment (step 3.9). */
const siteUrl = process.env['NUXT_SITE_URL'] ?? 'http://localhost:3000';

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  srcDir: '.',
  alias,
  modules: ['@nuxtjs/i18n', '@nuxtjs/robots', '@nuxtjs/sitemap'],
  // App components and composables are imported explicitly (code style, knip); Nuxt and module
  // composables (useI18n, useHead, …) stay auto-imported.
  components: { dirs: [] },
  imports: { scan: false },
  devtools: { enabled: true },
  ssr: true,
  css: [`${alias['@shared']}/ui/styles/global.css`],
  app: {
    head: {
      meta: [{ name: 'theme-color', content: tokens.color.bg.base }],
    },
  },
  runtimeConfig: {
    public: {
      /** Entry point of the Universe app; overridden by `NUXT_PUBLIC_UNIVERSE_URL`. */
      universeUrl: '/universe/',
    },
  },
  nitro: {
    // The Universe app is a separate build deployed next to this one.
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
