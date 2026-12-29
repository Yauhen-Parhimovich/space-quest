/** @type {import('stylelint').Config} */
export default {
  extends: [
    'stylelint-config-standard',
    'stylelint-config-html/vue',
    'stylelint-config-recess-order',
  ],
  ignoreFiles: ['**/dist/**', '**/.output/**', '**/.nuxt/**', '**/coverage/**', 'docs/**'],
  rules: {
    // Бандлеры (Vite) разрешают строковые импорты, включая алиасы и пакеты.
    'import-notation': 'string',
    'declaration-no-important': true,
    'selector-max-id': 0,
    'selector-max-compound-selectors': 4,
    'max-nesting-depth': 3,
    'color-named': 'never',
    'selector-class-pattern': [
      '^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$',
      { message: 'Use kebab-case BEM: block__element--modifier' },
    ],
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['deep', 'global'] }],
    // Цвета берутся только из дизайн-токенов (src/shared/tokens).
    'color-no-hex': true,
    // Тёмный акцент не проходит AA как текст: только линии, обводки и фоны (10.D7).
    'declaration-property-value-disallowed-list': [
      { color: ['/--dq-color-accent-strong/'] },
      { message: 'Use var(--dq-color-accent-base) for text' },
    ],
    'function-disallowed-list': [
      ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color'],
      { message: 'Use a design token: var(--dq-color-*)' },
    ],
  },
  overrides: [
    {
      files: ['src/shared/tokens/**'],
      rules: { 'color-no-hex': null, 'function-disallowed-list': null },
    },
  ],
};
