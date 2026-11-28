/** @type {import('stylelint').Config} */
export default {
  extends: [
    'stylelint-config-standard',
    'stylelint-config-html/vue',
    'stylelint-config-recess-order',
  ],
  ignoreFiles: ['**/dist/**', '**/.output/**', '**/.nuxt/**', '**/coverage/**', 'docs/**'],
  rules: {
    // Bundlers (Vite) resolve string imports, including aliases and packages.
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
    'selector-pseudo-class-no-unknown': [
      true,
      { ignorePseudoClasses: ['deep', 'global', 'slotted'] },
    ],
    // Colors come only from design tokens (src/shared/tokens).
    'color-no-hex': true,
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
