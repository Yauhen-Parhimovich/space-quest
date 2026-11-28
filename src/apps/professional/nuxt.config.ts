import { alias } from '../../../aliases.ts'
import { tokens } from '../../shared/tokens/index.ts'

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
}

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  srcDir: '.',
  alias,
  devtools: { enabled: true },
  ssr: true,
  css: [`${alias['@shared']}/tokens/tokens.css`],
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
