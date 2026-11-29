// Позволяет type-aware oxlint (tsgolint) разрешать импорты SFC; реальные типы vue-tsc
// разрешает сам.
declare module '*.vue' {
  import type { DefineComponent } from 'vue';

  const component: DefineComponent;
  export default component;
}
