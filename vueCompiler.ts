/**
 * Опции компилятора шаблонов Vue, общие для Nuxt, Vitest и Storybook. Теги `dq-*` — нативные
 * custom elements (`@modules/framework-agnostic`), Vue не должен искать для них компоненты.
 */
export const vueCompilerOptions = {
  isCustomElement: (tag: string): boolean => tag.startsWith('dq-'),
};
