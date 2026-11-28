/**
 * ESLint is scoped to what oxlint cannot cover: Vue SFC templates and naming conventions.
 * Script logic is linted by oxlint (see .oxlintrc.json); overlapping rules are disabled
 * via eslint-plugin-oxlint, formatting is owned by Prettier.
 */
import prettier from 'eslint-config-prettier';
import oxlint from 'eslint-plugin-oxlint';
import vue from 'eslint-plugin-vue';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import vueParser from 'vue-eslint-parser';

import { localPlugin } from './eslint.rules.ts';

/**
 * Types PascalCase without an `I` prefix; type parameters `T`, `S` or `TName`.
 * Module-level constants: camelCase / PascalCase, UPPER_CASE only in `*.constants.ts`.
 */
const namingSelectors = [
  { selector: 'typeLike', format: ['PascalCase'] },
  { selector: 'interface', format: ['PascalCase'], custom: { regex: '^I[A-Z]', match: false } },
  {
    selector: 'typeParameter',
    format: null,
    custom: { regex: '^([A-Z]|T[A-Z][a-zA-Z]*)$', match: true },
  },
] as const;

export default defineConfig(
  { ignores: ['**/dist/**', '**/.output/**', '**/.nuxt/**', '**/coverage/**', 'docs/**'] },
  {
    files: ['**/*.vue'],
    extends: [vue.configs['flat/recommended']],
    plugins: { local: localPlugin },
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: ['.vue'],
        sourceType: 'module',
      },
    },
    rules: {
      'vue/block-lang': ['error', { script: { lang: 'ts' } }],
      'vue/block-order': ['error', { order: ['template', 'script', 'style'] }],
      'vue/enforce-style-attribute': ['error', { allow: ['scoped'] }],
      'vue/component-api-style': ['error', ['script-setup']],
      'vue/component-name-in-template-casing': [
        'error',
        'kebab-case',
        { registeredComponentsOnly: false },
      ],
      'vue/custom-event-name-casing': ['error', 'kebab-case'],
      'vue/define-emits-declaration': ['error', 'type-literal'],
      'vue/define-macros-order': [
        'error',
        { order: ['defineOptions', 'defineProps', 'defineEmits', 'defineSlots', 'defineModel'] },
      ],
      'vue/define-props-declaration': ['error', 'type-based'],
      'vue/html-button-has-type': 'error',
      'vue/no-unused-emit-declarations': 'error',
      'vue/no-unused-properties': 'error',
      'vue/no-unused-refs': 'error',
      'vue/no-useless-v-bind': 'error',
      'vue/no-v-html': 'error',
      'vue/no-required-prop-with-default': 'error',
      // Type-based optional props: `undefined` already means "not set"; a fake '' default hides it.
      'vue/require-default-prop': 'off',
      'vue/prefer-true-attribute-shorthand': 'error',
      'vue/prefer-use-template-ref': 'error',
      'vue/require-typed-ref': 'error',
      // Replaced by `local/require-define-slots`: slot types live in `*.types.ts`, which this rule
      // cannot resolve.
      'vue/require-explicit-slots': 'off',
      'local/require-define-slots': 'error',
      'local/component-types-in-file': 'error',
      'local/self-closing-style-src': 'error',
      // Components are imported explicitly; an unresolved tag silently renders nothing.
      'vue/no-undef-components': [
        'error',
        { ignorePatterns: ['^nuxt-', '^client-only$', '^router-(link|view)$'] },
      ],
      'vue/no-static-inline-styles': 'error',
      'vue/padding-line-between-blocks': ['error', 'always'],
      'vue/multi-word-component-names': 'error',
      'vue/attributes-order': [
        'error',
        {
          order: [
            'DEFINITION',
            'LIST_RENDERING',
            'CONDITIONALS',
            'RENDER_MODIFIERS',
            'GLOBAL',
            'UNIQUE',
            'TWO_WAY_BINDING',
            'OTHER_DIRECTIVES',
            'OTHER_ATTR',
            'EVENTS',
            'CONTENT',
          ],
          alphabetical: false,
        },
      ],
    },
  },
  {
    // Nuxt derives route and layout names from file names (`index.vue`, `default.vue`).
    files: ['src/apps/professional/{pages,layouts}/**/*.vue', 'src/apps/professional/error.vue'],
    rules: { 'vue/multi-word-component-names': 'off' },
  },
  {
    files: ['**/*.{ts,vue}'],
    languageOptions: { parser: vueParser, parserOptions: { parser: tseslint.parser } },
    plugins: { '@typescript-eslint': tseslint.plugin },
    rules: {
      '@typescript-eslint/naming-convention': [
        'error',
        ...namingSelectors,
        {
          selector: 'variable',
          modifiers: ['const', 'global'],
          format: ['camelCase', 'PascalCase'],
        },
      ],
    },
  },
  {
    files: ['**/*.constants.ts', '**/constants/**/*.ts'],
    rules: {
      '@typescript-eslint/naming-convention': [
        'error',
        ...namingSelectors,
        { selector: 'variable', modifiers: ['const', 'global'], format: ['UPPER_CASE'] },
      ],
    },
  },
  ...oxlint.buildFromOxlintConfigFile('./.oxlintrc.json'),
  prettier,
);
