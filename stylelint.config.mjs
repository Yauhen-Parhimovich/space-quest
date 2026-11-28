/** @type {import('stylelint').Config} */
export default {
  extends: [
    'stylelint-config-standard',
    'stylelint-config-html/vue',
    'stylelint-config-recess-order',
  ],
  ignoreFiles: ['**/dist/**', '**/.output/**', '**/.nuxt/**', '**/coverage/**', 'docs/**'],
  rules: {
    'declaration-no-important': true,
    'selector-max-id': 0,
    'selector-max-compound-selectors': 4,
    'max-nesting-depth': 3,
    'color-named': 'never',
    'selector-class-pattern': [
      '^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$',
      { message: 'Use kebab-case BEM: block__element--modifier' },
    ],
    'selector-pseudo-class-no-unknown': [
      true,
      { ignorePseudoClasses: ['deep', 'global', 'slotted'] },
    ],
  },
}
