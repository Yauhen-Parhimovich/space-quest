# Framework-agnostic UI (`@modules/framework-agnostic`)

One custom element, `<dq-rating>`, used by two hosts — a Vue component and plain DOM code — plus
a lab experiment built on it (KB L06). All data is synthetic.

## Layers

| Folder        | What                                                                      | Depends on        |
| ------------- | ------------------------------------------------------------------------- | ----------------- |
| `model/`      | Tag and event names, `RatingElement`, typed `RatingChangeDetail`, enums   | —                 |
| `element/`    | `defineRatingElement()` (Shadow DOM, attributes ↔ properties), listeners  | `model/`          |
| `hosts/`      | `mountVanillaHost(container, options)` — host without a framework         | `element/`        |
| `experiment/` | `createWidgetExperiment(texts)` — predicts listeners after mount cycles   | `@modules/lab`    |
| `components/` | `RatingVueHost` (Vue host), `WidgetPreview` (both hosts, measured counts) | `@shared/ui`, Vue |
| `testing/`    | English texts, preview labels and presentation for tests and stories      | `model/`          |

## Behaviour

- The class is created inside `defineRatingElement()`, so importing the module during SSR is safe;
  the definition is idempotent.
- Styles live in the shadow root; `--dq-*` tokens still apply because custom properties inherit.
- `dq-rate` is a `CustomEvent<{ value, previous }>` that bubbles and is `composed`; the global
  `HTMLElementEventMap` / `HTMLElementTagNameMap` augmentation types it for every host.
- `connectedCallback` subscribes to `window` `resize` through a `ListenerScope`;
  `disconnectedCallback` releases it unless the `leaky` flag is set for the demo. The preview
  mounts and unmounts the chosen host `cycles` times and measures the live listeners.
- The DOM is built with nodes, never `innerHTML`, so a host-provided label is never parsed as
  markup.
- Vue needs `dq-*` registered as custom elements (`compilerOptions.isCustomElement`) in Nuxt,
  Vitest and Storybook.
