# UI kit (`@shared/ui`)

Framework-level UI building blocks shared by every app. Values come only from `@shared/tokens`.

## Global styles

```ts
import '@shared/ui/styles/global.css'; // Inter (self-hosted), tokens, reset, base, typography
```

- `reset.css` — box model, margins, media and form defaults.
- `base.css` — document colors and font, `:focus-visible` ring, selection, scrollbars.
- `typography.css` — semantic-agnostic scale: `.dq-display`, `.dq-heading-{lg,md,sm}`, `.dq-title`,
  `.dq-subtitle`, `.dq-lead`, `.dq-body`, `.dq-body-sm`, `.dq-caption`, `.dq-eyebrow`, `.dq-meta`,
  `.dq-mono`, plus `.dq-visually-hidden`.

## Storybook

`npm run storybook`. Foundations (colors, typography, focus) live in `foundations/`; component
stories sit next to their components. Every story is covered by visual tests (`e2e/storybook`).
