/**
 * Design tokens — the single source of truth for visual constants.
 *
 * Values are PROVISIONAL: taken from the Dev Quest 2.0 prototype (`styles.css`) and will be
 * replaced after the design review. Consumers must reference tokens by name only, so the
 * final palette and scale can be swapped here without touching components.
 */

export interface TokenTree {
  readonly [key: string]: string | TokenTree
}

export type TokenOverrides<T> = {
  readonly [K in keyof T]?: T[K] extends string ? string : TokenOverrides<T[K]>
}

export const tokens = {
  color: {
    bg: {
      base: '#0d0e11',
      deep: '#08090b',
    },
    surface: {
      base: '#17191d',
      card: '#1c1e23',
      elevated: '#1f2126',
      raised: '#27292f',
    },
    line: {
      base: '#34363c',
      soft: '#292b31',
    },
    text: {
      base: '#f3f0e9',
      muted: '#a4a4a8',
      faint: '#73757b',
      onAccent: '#08090b',
    },
    accent: {
      base: '#d8b476',
      strong: '#a67d48',
      soft: '#f8e2ba',
    },
    status: {
      success: '#a9cfb5',
      danger: '#e4a5a2',
    },
    focus: {
      ring: '#f8e2ba',
    },
  },
  font: {
    family: {
      sans: "'Inter', 'Segoe UI', 'Arial', sans-serif",
      mono: "'SFMono-Regular', 'Consolas', 'Liberation Mono', monospace",
    },
    size: {
      '3xs': '9px',
      '2xs': '10px',
      xs: '11px',
      sm: '12px',
      md: '13px',
      base: '15px',
      lg: '20px',
      xl: '24px',
      '2xl': '31px',
      '3xl': '42px',
      'heading-sm': 'clamp(24px, 3vw, 40px)',
      'heading-md': 'clamp(32px, 4vw, 56px)',
      'heading-lg': 'clamp(45px, 5vw, 78px)',
      display: 'clamp(50px, 6.5vw, 104px)',
    },
    weight: {
      regular: '400',
      medium: '600',
      semibold: '650',
      bold: '750',
      heavy: '800',
    },
    leading: {
      none: '1',
      tight: '1.08',
      normal: '1.5',
      relaxed: '1.7',
      loose: '1.8',
    },
    tracking: {
      tighter: '-0.05em',
      tight: '-0.04em',
      normal: '0',
      wide: '0.08em',
      wider: '0.12em',
      widest: '0.2em',
    },
  },
  space: {
    '0': '0',
    '1': '4px',
    '2': '8px',
    '3': '12px',
    '4': '16px',
    '5': '20px',
    '6': '24px',
    '8': '32px',
    '10': '40px',
    '12': '48px',
    '16': '64px',
  },
  radius: {
    xs: '6px',
    sm: '8px',
    md: '10px',
    lg: '12px',
    xl: '14px',
    '2xl': '16px',
    pill: '999px',
    circle: '50%',
  },
  shadow: {
    sm: '0 6px 15px #0005',
    md: '0 9px 30px #9b6a2929',
    lg: '0 22px 65px #00000061',
    glow: '0 0 48px #ba8b353f',
  },
  motion: {
    duration: {
      instant: '0ms',
      fast: '150ms',
      base: '200ms',
      slow: '300ms',
    },
    easing: {
      standard: 'cubic-bezier(0.2, 0, 0, 1)',
      emphasized: 'cubic-bezier(0.3, 0, 0, 1.3)',
      linear: 'linear',
    },
  },
  breakpoint: {
    sm: '430px',
    md: '780px',
    lg: '1180px',
  },
  z: {
    base: '0',
    raised: '2',
    sticky: '10',
    nav: '20',
    overlay: '30',
    dialog: '40',
    toast: '50',
  },
} as const satisfies TokenTree

export type Tokens = typeof tokens

/** Applied under `@media (prefers-reduced-motion: reduce)`. */
export const reducedMotionOverrides = {
  motion: {
    duration: {
      fast: '0ms',
      base: '0ms',
      slow: '0ms',
    },
  },
} as const satisfies TokenOverrides<Tokens>

/** Applied under `@media (prefers-contrast: more)`. */
export const highContrastOverrides = {
  color: {
    line: {
      base: '#8a8c92',
      soft: '#5c5e64',
    },
    text: {
      muted: '#d4d4d8',
      faint: '#b0b2b8',
    },
  },
} as const satisfies TokenOverrides<Tokens>

/** Viewport breakpoints in px for `matchMedia` and renderers (CSS vars cannot be used in media queries). */
export const breakpoints = {
  sm: 430,
  md: 780,
  lg: 1180,
} as const satisfies Record<keyof Tokens['breakpoint'], number>
