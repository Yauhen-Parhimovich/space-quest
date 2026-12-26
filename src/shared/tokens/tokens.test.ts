import { describe, expect, it } from 'vitest';

import { flattenTokens, getTokenName, getTokenVar, renderTokensCss } from './css.utils.ts';
import {
  breakpoints,
  highContrastOverrides,
  reducedMotionOverrides,
  spaceThemeOverrides,
  tokens,
} from './tokens.ts';
import type { TokenTree } from './tokens.types.ts';

function getChannel(hex: string, offset: number): number {
  const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
  return value <= 0.039_28 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function getLuminance(hex: string): number {
  return 0.2126 * getChannel(hex, 1) + 0.7152 * getChannel(hex, 3) + 0.0722 * getChannel(hex, 5);
}

/** Коэффициент контраста WCAG 2.x между двумя цветами `#rrggbb`. */
function getContrast(foreground: string, background: string): number {
  const [light, dark] = [getLuminance(foreground), getLuminance(background)].toSorted(
    (a, b) => b - a,
  );
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}

function getNames(tree: TokenTree): string[] {
  return flattenTokens(tree).map(({ name }) => name);
}

describe('tokens.css', () => {
  it('declares reduced-motion and high-contrast modes', () => {
    const css = renderTokensCss();
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toContain('@media (prefers-contrast: more)');
  });

  it('declares the Space theme before media blocks so they still apply over it', () => {
    const css = renderTokensCss();
    const theme = css.indexOf("[data-theme='space'] {");
    expect(theme).toBeGreaterThan(0);
    expect(theme).toBeLessThan(css.indexOf('@media'));
  });
});

describe('flattenTokens', () => {
  it('produces unique kebab-case custom property names with non-empty values', () => {
    const declarations = flattenTokens(tokens);
    const all = declarations.map(({ name }) => name);

    expect(new Set(all).size).toBe(all.length);
    for (const { name, value } of declarations) {
      expect(name).toMatch(/^--dq(-[a-z0-9]+)+$/);
      expect(value.trim()).not.toBe('');
    }
  });

  it('overrides only tokens that exist in the base set', () => {
    const base = new Set(getNames(tokens));
    const overrides = [reducedMotionOverrides, highContrastOverrides, spaceThemeOverrides];
    for (const name of overrides.flatMap(getNames)) {
      expect(base.has(name)).toBe(true);
    }
  });
});

describe('getTokenName / getTokenVar', () => {
  it('maps a token path to its custom property', () => {
    expect(getTokenName('color.text.onAccent')).toBe('--dq-color-text-on-accent');
    expect(getTokenVar('font.size.2xl')).toBe('var(--dq-font-size-2xl)');
  });
});

describe('breakpoints', () => {
  it('match the CSS breakpoint tokens', () => {
    for (const [key, px] of Object.entries(breakpoints)) {
      expect(tokens.breakpoint).toHaveProperty(key, `${String(px)}px`);
    }
  });
});

describe('color contrast (WCAG 2.2 AA)', () => {
  const { bg, surface, text, accent } = tokens.color;
  const backgrounds = [bg.base, bg.deep, surface.base, surface.card, surface.elevated];

  it.each(backgrounds)('body and muted text reach 4.5:1 on %s', (background) => {
    expect(getContrast(text.base, background)).toBeGreaterThanOrEqual(4.5);
    expect(getContrast(text.muted, background)).toBeGreaterThanOrEqual(4.5);
    expect(getContrast(accent.base, background)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(backgrounds)('faint text reaches 3:1 (large text / UI) on %s', (background) => {
    expect(getContrast(text.faint, background)).toBeGreaterThanOrEqual(3);
  });

  it('text on accent reaches 4.5:1', () => {
    expect(getContrast(text.onAccent, accent.base)).toBeGreaterThanOrEqual(4.5);
  });

  it('high-contrast mode improves secondary text to 7:1 (AAA)', () => {
    const { muted, faint } = highContrastOverrides.color.text;
    expect(getContrast(muted, bg.base)).toBeGreaterThanOrEqual(7);
    expect(getContrast(faint, bg.base)).toBeGreaterThanOrEqual(7);
  });
});

describe('Space theme contrast (WCAG 2.2 AA)', () => {
  const { bg, surface, text, accent, select } = spaceThemeOverrides.color;
  const backgrounds = [bg.base, bg.deep, surface.base, surface.card, surface.elevated];

  it.each(backgrounds)('text, accent and selection reach 4.5:1 on %s', (background) => {
    for (const color of [text.base, text.muted, accent.base, accent.soft, select.base]) {
      expect(getContrast(color, background)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(backgrounds)('faint text reaches 3:1 on %s', (background) => {
    expect(getContrast(text.faint, background)).toBeGreaterThanOrEqual(3);
  });

  it('text on accent and on selection reaches 4.5:1', () => {
    expect(getContrast(text.onAccent, accent.base)).toBeGreaterThanOrEqual(4.5);
    expect(getContrast(text.onAccent, select.base)).toBeGreaterThanOrEqual(4.5);
  });
});
