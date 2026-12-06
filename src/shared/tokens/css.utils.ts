import { CSS_VAR_PREFIX, SPACE_THEME_SELECTOR } from './tokens.constants.ts';
import {
  highContrastOverrides,
  reducedMotionOverrides,
  spaceThemeOverrides,
  tokens,
} from './tokens.ts';
import type { Tokens } from './tokens.ts';
import type { CssDeclaration, TokenPath, TokenTree } from './tokens.types.ts';

function toKebabCase(segment: string): string {
  return segment.replaceAll(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);
}

function convertPathToName(segments: readonly string[]): string {
  return `--${[CSS_VAR_PREFIX, ...segments.map(toKebabCase)].join('-')}`;
}

/** Имя custom property для пути токена: `'color.text.onAccent'` → `'--dq-color-text-on-accent'`. */
export function getTokenName(path: TokenPath<Tokens>): string {
  return convertPathToName(path.split('.'));
}

/** Ссылка `var()` для пути токена — для inline-стилей и CSS-in-TS. */
export function getTokenVar(path: TokenPath<Tokens>): string {
  return `var(${getTokenName(path)})`;
}

/** Разворачивает дерево токенов в объявления custom property в порядке определения. */
export function flattenTokens(tree: TokenTree, parents: readonly string[] = []): CssDeclaration[] {
  return Object.entries(tree).flatMap(([key, value]) => {
    const segments = [...parents, key];
    return typeof value === 'string'
      ? [{ name: convertPathToName(segments), value }]
      : flattenTokens(value, segments);
  });
}

function renderBlock(selector: string, tree: TokenTree, indent = ''): string {
  const body = flattenTokens(tree)
    .map(({ name, value }) => `${indent}  ${name}: ${value};`)
    .join('\n');
  return `${indent}${selector} {\n${body}\n${indent}}`;
}

function renderMedia(query: string, tree: TokenTree): string {
  return `@media (${query}) {\n${renderBlock(':root', tree, '  ')}\n}`;
}

/** Полное содержимое `tokens.css`. */
export function renderTokensCss(): string {
  const sections = [
    '/* Сгенерировано `npm run tokens:generate`. Не править вручную. */',
    renderBlock(':root', tokens),
    renderBlock(SPACE_THEME_SELECTOR, spaceThemeOverrides),
    renderMedia('prefers-reduced-motion: reduce', reducedMotionOverrides),
    renderMedia('prefers-contrast: more', highContrastOverrides),
  ];
  return `${sections.join('\n\n')}\n`;
}
