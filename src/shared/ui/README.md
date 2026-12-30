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
- `touch.css` — `.dq-touch-target`: invisible 44×44 px hit area below 780 px for controls that are at
  least 36 px high and 8 px apart. Links outside running text use `<AppLink standalone>`.

## Components

`import { AppButton, AppTabs, useHashModel } from '@shared/ui'` — every component lives in
`components/<Name>/` with its story and unit test; enums and types in `model/`.

| Component                        | Notes                                                                                          |
| -------------------------------- | ---------------------------------------------------------------------------------------------- |
| `AppButton`                      | `primary` / `secondary` / `quiet`, `md` / `sm`; `href` renders a link; `loading`, `iconOnly`   |
| `AppLink`                        | text link; absolute URLs open in a new tab with a screen-reader note                           |
| `AppTag`, `AppStatusBadge`       | `Tone` palette; the badge text carries the meaning, the dot repeats it                         |
| `AppCard`                        | `featured` / `compact`; `interactive` + `.app-card-link` stretches the link over the card      |
| `AppTabs`                        | WAI-ARIA tabs, arrows/Home/End; `v-model` + `useHashModel` for deep links (`#engineering`)     |
| `AppSectionHeader`               | eyebrow, title (`level` 2–4), lead, `action` slot                                              |
| `AppIcon`                        | own SVG set, 24×24 grid, `currentColor`; decorative, name comes from the label                 |
| `AppNavRail`                     | primary nav, `aria-current`, `compact` mode; `link` slot for router links                      |
| `AppFooter`                      | start/end slots                                                                                |
| `AppCopyButton`                  | clipboard copy, result announced via `role="status"`                                           |
| `AppEmptyState`, `AppErrorState` | empty result with an action; failure as `role="alert"` with `retry`                            |
| `AppSkeleton`                    | `text` / `block` / `circle`, hidden from assistive tech, static under reduced motion           |
| `AppDialog`                      | native `<dialog>`: focus trap, Esc, backdrop click; `v-model:open`; `placement="bottom"` sheet |
| `AppTooltip`                     | hover/focus hint, Esc dismisses; bind `describedBy` to the trigger                             |

Default UI strings are Russian (primary locale) and every one is overridable via a prop.

## Storybook

`npm run storybook`. Foundations (colors, typography, focus) live in `foundations/`; component
stories sit next to their components. Every story is covered by visual tests and an axe
(WCAG 2.2 AA) check in `e2e/storybook`.
