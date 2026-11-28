import { tokens } from '@dev-quest/design-tokens'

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
}

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: true },
  ssr: true,
  css: ['@dev-quest/design-tokens/tokens.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      title: 'Dev Quest',
      meta: [{ name: 'theme-color', content: tokens.color.bg.base }],
    },
  },
  typescript: {
    strict: true,
    typeCheck: false,
    tsConfig: { compilerOptions: strictCompilerOptions },
    nodeTsConfig: { compilerOptions: strictCompilerOptions },
  },
})
