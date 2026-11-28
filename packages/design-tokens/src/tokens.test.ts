import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { flattenTokens, renderTokensCss, tokenName, tokenVar } from './css.ts'
import {
  breakpoints,
  highContrastOverrides,
  reducedMotionOverrides,
  tokens,
  type TokenTree,
} from './tokens.ts'

const channel = (hex: string, offset: number): number => {
  const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255
  return value <= 0.039_28 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

const luminance = (hex: string): number =>
  0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5)

/** WCAG 2.x contrast ratio between two `#rrggbb` colors. */
const contrast = (foreground: string, background: string): number => {
  const [light, dark] = [luminance(foreground), luminance(background)].toSorted((a, b) => b - a)
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05)
}

const names = (tree: TokenTree): string[] => flattenTokens(tree).map(({ name }) => name)

describe('tokens.css', () => {
  it('is in sync with the token source (run `npm run generate` after editing tokens.ts)', () => {
    const file = readFileSync(new URL('tokens.css', import.meta.url), 'utf8')
    expect(file).toBe(renderTokensCss())
  })

  it('declares reduced-motion and high-contrast modes', () => {
    const css = renderTokensCss()
    expect(css).toContain('@media (prefers-reduced-motion: reduce)')
    expect(css).toContain('@media (prefers-contrast: more)')
  })
})

describe('flattenTokens', () => {
  it('produces unique kebab-case custom property names with non-empty values', () => {
    const declarations = flattenTokens(tokens)
    const all = declarations.map(({ name }) => name)

    expect(new Set(all).size).toBe(all.length)
    for (const { name, value } of declarations) {
      expect(name).toMatch(/^--dq(-[a-z0-9]+)+$/)
      expect(value.trim()).not.toBe('')
    }
  })

  it('overrides only tokens that exist in the base set', () => {
    const base = new Set(names(tokens))
    for (const name of [...names(reducedMotionOverrides), ...names(highContrastOverrides)]) {
      expect(base.has(name)).toBe(true)
    }
  })
})

describe('tokenName / tokenVar', () => {
  it('maps a token path to its custom property', () => {
    expect(tokenName('color.text.onAccent')).toBe('--dq-color-text-on-accent')
    expect(tokenVar('font.size.2xl')).toBe('var(--dq-font-size-2xl)')
  })
})

describe('breakpoints', () => {
  it('match the CSS breakpoint tokens', () => {
    for (const [key, px] of Object.entries(breakpoints)) {
      expect(tokens.breakpoint).toHaveProperty(key, `${String(px)}px`)
    }
  })
})

describe('color contrast (WCAG 2.2 AA)', () => {
  const { bg, surface, text, accent } = tokens.color
  const backgrounds = [bg.base, bg.deep, surface.base, surface.card, surface.elevated]

  it.each(backgrounds)('body and muted text reach 4.5:1 on %s', (background) => {
    expect(contrast(text.base, background)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(text.muted, background)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(accent.base, background)).toBeGreaterThanOrEqual(4.5)
  })

  it.each(backgrounds)('faint text reaches 3:1 (large text / UI) on %s', (background) => {
    expect(contrast(text.faint, background)).toBeGreaterThanOrEqual(3)
  })

  it('text on accent reaches 4.5:1', () => {
    expect(contrast(text.onAccent, accent.base)).toBeGreaterThanOrEqual(4.5)
  })

  it('high-contrast mode improves secondary text to 7:1 (AAA)', () => {
    const { muted, faint } = highContrastOverrides.color.text
    expect(contrast(muted, bg.base)).toBeGreaterThanOrEqual(7)
    expect(contrast(faint, bg.base)).toBeGreaterThanOrEqual(7)
  })
})
