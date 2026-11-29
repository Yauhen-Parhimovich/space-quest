import { ContentBundleSchema } from '../model';
import { ContentValidationError, parseContent } from '../validation';
import { checkPublication } from './gating.utils.ts';
import { checkIntegrity } from './integrity.utils.ts';
import { localize } from './localize.utils.ts';
import type { BuildMode, ContentBundle, Locale } from '../model';
import type { ContentIssue } from '../validation';

/**
 * `caseStudies.6.stack.0` → `caseStudies[H-01].stack.0`, чтобы ошибки указывали на авторский
 * файл.
 */
function addEntityIdToPath(bundle: ContentBundle, issue: ContentIssue): ContentIssue {
  const [collection, index, ...rest] = issue.path.split('.');
  if (collection === undefined || index === undefined || !/^\d+$/u.test(index)) {
    return issue;
  }
  const entities: unknown = Object.entries(bundle).find(([key]) => key === collection)?.[1];
  const entity: unknown = Array.isArray(entities) ? entities[Number(index)] : undefined;
  if (typeof entity !== 'object' || entity === null || !('id' in entity)) {
    return issue;
  }
  return { ...issue, path: [`${collection}[${String(entity.id)}]`, ...rest].join('.') };
}

/**
 * Авторский источник → публичный бандл для одной локали: разрешить локализованные значения,
 * проверить структуру и ссылочную целостность, применить гейт публикации.
 * @throws {ContentValidationError} со всеми ошибками, найденными упавшим этапом.
 */
export function buildContentBundle(
  source: Readonly<Record<string, unknown>>,
  locale: Locale,
  mode: BuildMode,
): ContentBundle {
  const origin = `content (${locale}, ${mode})`;
  const localized = localize({ ...source, locale }, locale);
  if (localized.issues.length > 0) {
    throw new ContentValidationError(origin, localized.issues);
  }
  const bundle = parseContent(ContentBundleSchema, localized.value, origin);
  const issues = [...checkIntegrity(bundle), ...checkPublication(bundle, mode)];
  if (issues.length > 0) {
    throw new ContentValidationError(
      origin,
      issues.map((issue) => addEntityIdToPath(bundle, issue)),
    );
  }
  return bundle;
}
