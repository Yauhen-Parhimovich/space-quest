/**
 * ESLint is scoped to what oxlint cannot cover: Vue SFC templates.
 * Script logic is linted by oxlint (see .oxlintrc.json); overlapping rules are disabled
 * via eslint-plugin-oxlint, formatting is owned by Prettier.
 */
import prettier from 'eslint-config-prettier'
import oxlint from 'eslint-plugin-oxlint'
import vue from 'eslint-plugin-vue'
import { defineConfig } from 'eslint/config'
import tseslint from 'typescript-eslint'

export default defineConfig(
  { ignores: ['**/dist/**', '**/.output/**', '**/.nuxt/**', '**/coverage/**', 'docs/**'] },
  {
    files: ['**/*.vue'],
    extends: [vue.configs['flat/recommended']],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: ['.vue'],
        sourceType: 'module',
      },
    },
    rules: {
      'vue/block-lang': ['error', { script: { lang: 'ts' } }],
      'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
      'vue/component-api-style': ['error', ['script-setup']],
      'vue/component-name-in-template-casing': [
        'error',
        'PascalCase',
        { registeredComponentsOnly: false },
      ],
      'vue/custom-event-name-casing': ['error', 'camelCase'],
      'vue/define-emits-declaration': ['error', 'type-literal'],
      'vue/define-macros-order': [
        'error',
        { order: ['defineOptions', 'defineProps', 'defineEmits', 'defineModel', 'defineSlots'] },
      ],
      'vue/define-props-declaration': ['error', 'type-based'],
      'vue/html-button-has-type': 'error',
      'vue/no-unused-emit-declarations': 'error',
      'vue/no-unused-properties': 'error',
      'vue/no-unused-refs': 'error',
      'vue/no-useless-v-bind': 'error',
      'vue/no-v-html': 'error',
      'vue/no-required-prop-with-default': 'error',
      'vue/prefer-true-attribute-shorthand': 'error',
      'vue/prefer-use-template-ref': 'error',
      'vue/require-typed-ref': 'error',
      'vue/require-explicit-slots': 'error',
      'vue/no-static-inline-styles': 'error',
      'vue/padding-line-between-blocks': 'error',
    },
  },
  ...oxlint.buildFromOxlintConfigFile('./.oxlintrc.json'),
  prettier,
)
