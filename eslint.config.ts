/**
 * ESLint ограничен тем, что не покрывает oxlint: шаблоны Vue SFC и соглашения об именах.
 * Логику скриптов линтит oxlint (см. .oxlintrc.json); пересекающиеся правила отключены
 * через eslint-plugin-oxlint, форматирование отдано Prettier.
 */
import prettier from 'eslint-config-prettier';
import oxlint from 'eslint-plugin-oxlint';
import vue from 'eslint-plugin-vue';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import vueParser from 'vue-eslint-parser';

import { localPlugin } from './eslint.rules.ts';

/**
 * Типы в PascalCase без префикса `I`; параметры типов `T`, `S` или `TName`.
 * Константы уровня модуля: camelCase / PascalCase, UPPER_CASE только в `*.constants.ts`.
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
      // Опциональные props по типам: `undefined` уже означает «не задано»;
      // фиктивный '' это скрывает.
      'vue/require-default-prop': 'off',
      'vue/prefer-true-attribute-shorthand': 'error',
      'vue/prefer-use-template-ref': 'error',
      'vue/require-typed-ref': 'error',
      // Заменено на `local/require-define-slots`: типы слотов лежат в `*.types.ts`, которые это
      // правило не умеет разрешать.
      'vue/require-explicit-slots': 'off',
      'local/require-define-slots': 'error',
      'local/component-types-in-file': 'error',
      'local/self-closing-style-src': 'error',
      // Компоненты импортируются явно; неразрешённый тег молча ничего не рендерит.
      'vue/no-undef-components': [
        'error',
        { ignorePatterns: ['^nuxt-', '^client-only$', '^router-(link|view)$', '^dq-'] },
      ],
      'vue/no-static-inline-styles': 'error',
      'vue/padding-line-between-blocks': ['error', 'always'],
      'vue/multi-word-component-names': 'error',
      // 10.E4: «божественные» экраны — логику по типам выносить в composables и компоненты.
      'vue/max-lines-per-block': ['error', { script: 250 }],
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
    // 10.E4: ещё не разбитые файлы; каждый PR разбивки убирает свой файл из списка.
    files: [
      'src/apps/space/screens/MissionScreen.vue',
      'src/apps/space/screens/ShipScreen.vue',
      'src/apps/space/components/PaintedBackdrop.vue',
    ],
    rules: { 'vue/max-lines-per-block': 'off' },
  },
  {
    // Nuxt выводит имена маршрутов и лейаутов из имён файлов (`index.vue`, `default.vue`).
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
