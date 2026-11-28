// Lets type-aware oxlint (tsgolint) resolve SFC imports; vue-tsc resolves real component types itself.
declare module '*.vue' {
  import type { DefineComponent } from 'vue';

  const component: DefineComponent;
  export default component;
}
