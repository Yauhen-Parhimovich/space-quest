/**
 * Дизайн-токены — единый источник истины для визуальных констант.
 *
 * Значения ВРЕМЕННЫЕ: взяты из прототипа Dev Quest 2.0 (`styles.css`) и будут заменены после
 * дизайн-ревью. Потребители обязаны ссылаться на токены только по имени, чтобы итоговую палитру
 * и шкалу можно было заменить здесь, не трогая компоненты.
 */

import type { TokenOverrides, TokenTree } from './tokens.types.ts';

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
      faint: '#96989e',
      onAccent: '#08090b',
    },
    /** `strong` — только линии, обводки и фоны: как текст он не проходит AA, текстом идёт `base`. */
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
    /**
     * Полупрозрачные стеклянные панели поверх сцены (HUD Space); `soft` — заголовки, счётчики;
     * `solid` — стекло без размытия на пресете `low`, плотнее (92 %), чтобы текст читался.
     */
    glass: {
      base: '#1c1e23b8',
      soft: '#1c1e238c',
      solid: '#1c1e23eb',
    },
    /** Выбранный объект: в Professional совпадает с акцентом, в Space — оранжевый сигнал. */
    select: {
      base: '#d8b476',
      soft: '#d8b47629',
    },
  },
  font: {
    family: {
      sans: "'Inter Variable', 'Inter', 'Segoe UI', 'Arial', sans-serif",
      mono: "ui-monospace, 'SFMono-Regular', 'Menlo', 'Consolas', 'Liberation Mono', monospace",
    },
    /** `3xs` — только надзаголовки капсом с разрядкой; остальной текст не мельче 12 px. */
    size: {
      '3xs': '11px',
      '2xs': '12px',
      xs: '12px',
      sm: '13px',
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
} as const satisfies TokenTree;

export type Tokens = typeof tokens;

/** Применяется в `@media (prefers-reduced-motion: reduce)`. */
export const reducedMotionOverrides = {
  motion: {
    duration: {
      fast: '0ms',
      base: '0ms',
      slow: '0ms',
    },
  },
} as const satisfies TokenOverrides<Tokens>;

/** Применяется в `@media (prefers-contrast: more)`. */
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
} as const satisfies TokenOverrides<Tokens>;

/**
 * Тема HUD Space (`[data-theme='space']`, макет 9.D1/9.D2 «HUD · компоненты»): тёмный navy,
 * циан-голограммы, оранжевый — выбранное. Применяется до media-блоков, поэтому
 * `prefers-contrast: more` по-прежнему усиливает линии и вторичный текст.
 */
export const spaceThemeOverrides = {
  color: {
    bg: {
      base: '#050914',
      deep: '#03060e',
    },
    surface: {
      base: '#08122a',
      card: '#0a1630',
      elevated: '#0d1b38',
      raised: '#132447',
    },
    line: {
      base: '#3dd9ff47',
      soft: '#3dd9ff2e',
    },
    text: {
      base: '#eaf4ff',
      muted: '#a8bfde',
      faint: '#7d93b4',
      onAccent: '#050f1f',
    },
    accent: {
      base: '#3dd9ff',
      strong: '#3dd9ff99',
      soft: '#a6eeff',
    },
    focus: {
      ring: '#3dd9ff',
    },
    glass: {
      base: '#060e20b8',
      soft: '#060e208c',
      solid: '#060e20eb',
    },
    select: {
      base: '#ff9e42',
      soft: '#ff9e4229',
    },
  },
  font: {
    family: {
      mono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', 'Menlo', 'Consolas', monospace",
    },
  },
  shadow: {
    md: '0 9px 30px #3dd9ff1f',
    glow: '0 0 48px #3dd9ff40',
  },
} as const satisfies TokenOverrides<Tokens>;

/**
 * Брейкпоинты вьюпорта в px для `matchMedia` и рендереров (CSS-переменные в media queries
 * недоступны).
 */
export const breakpoints = {
  sm: 430,
  md: 780,
  lg: 1180,
} as const satisfies Record<keyof Tokens['breakpoint'], number>;
