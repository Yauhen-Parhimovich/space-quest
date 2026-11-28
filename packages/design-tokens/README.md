# @dev-quest/design-tokens

Single source of truth for visual constants: color, typography, spacing, radii, shadows, motion,
breakpoints and z-index. Values are **provisional** (taken from the prototype) until the design
review; components must reference tokens by name only.

## Usage

```ts
import '@dev-quest/design-tokens/tokens.css' // CSS custom properties: --dq-*
import { tokens, tokenVar, breakpoints } from '@dev-quest/design-tokens'

tokenVar('color.accent.base') // 'var(--dq-color-accent-base)'
tokens.color.bg.base // raw value, e.g. for canvas / WebGL renderers
window.matchMedia(`(min-width: ${breakpoints.md}px)`)
```

```css
.card {
  color: var(--dq-color-text-base);
  transition: transform var(--dq-motion-duration-base) var(--dq-motion-easing-standard);
}
```

Raw hex / `rgb()` colors are rejected by Stylelint everywhere except this package.

## Modes

- `prefers-reduced-motion: reduce` — motion durations collapse to `0ms`.
- `prefers-contrast: more` — stronger lines and secondary text (AAA contrast).

## Editing tokens

1. Change `src/tokens.ts`.
2. Run `npm run generate -w @dev-quest/design-tokens` to rebuild `src/tokens.css`.
3. Tests fail if the CSS is out of sync or text colors drop below WCAG 2.2 AA contrast.
