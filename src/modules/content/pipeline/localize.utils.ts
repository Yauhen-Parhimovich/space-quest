import { Locale } from '../model';
import { joinPath } from './path.utils.ts';
import type { ContentIssue } from '../validation';
import type { LocalizeResult } from './pipeline.types.ts';

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Разрешает авторский исходный контент для одной локали. Любой объект, ключи которого — коды
 * локалей, — локализованное значение (`{ ru: '…', en: '…' }` или списки по локалям) и
 * заменяется своей записью для `locale`; всё остальное — ID, связи, статусы — по замыслу общее
 * для локалей. Локализованное значение обязано задавать каждую локаль, поэтому пропущенный
 * перевод ломает сборку.
 */
export function localize(source: unknown, locale: Locale): LocalizeResult {
  const locales: readonly string[] = Object.values(Locale);
  const localeKeys = new Set(locales);
  const issues: ContentIssue[] = [];

  function visit(node: unknown, path: string): unknown {
    if (Array.isArray(node)) {
      return node.map((item: unknown, index) => visit(item, joinPath(path, String(index))));
    }
    if (!isRecord(node)) {
      return node;
    }

    const keys = Object.keys(node);
    const localeKeyCount = keys.filter((key) => localeKeys.has(key)).length;
    if (localeKeyCount === 0) {
      return Object.fromEntries(keys.map((key) => [key, visit(node[key], joinPath(path, key))]));
    }
    if (localeKeyCount !== keys.length || localeKeyCount !== locales.length) {
      issues.push({ path, message: `Localized value must define exactly: ${locales.join(', ')}` });
      return undefined;
    }
    return visit(node[locale], path);
  }

  return { value: visit(source, ''), issues };
}
