import { BuildMode, PublicationStatus } from '../model';
import { joinPath } from './path.utils.ts';
import { CONTENT_TODO_MARKER } from './pipeline.constants.ts';
import type { ContentBundle } from '../model';
import type { ContentIssue } from '../validation';

export function hasContentTodo(text: string): boolean {
  return text.includes(CONTENT_TODO_MARKER);
}

/**
 * Гейт публикации. Материал `verified-private` не должен попадать в публичный источник ни в
 * каком режиме: скрыть его в UI недостаточно. Release-сборки дополнительно отклоняют
 * `TODO(content)`. `illustrative`, `planned` и `implemented-unverified` — публичные статусы,
 * отображаемые с бейджем, как требует политика публикации.
 */
export function checkPublication(bundle: ContentBundle, mode: BuildMode): ContentIssue[] {
  const issues: ContentIssue[] = [];

  function visit(node: unknown, path: string): void {
    if (typeof node === 'string') {
      if (mode === BuildMode.RELEASE && hasContentTodo(node)) {
        issues.push({ path, message: `Unresolved ${CONTENT_TODO_MARKER} in a release build` });
      }
      return;
    }
    if (typeof node !== 'object' || node === null) {
      return;
    }

    for (const [key, value] of Object.entries(node)) {
      const childPath = joinPath(path, key);
      if (key === 'status' && value === PublicationStatus.VERIFIED_PRIVATE) {
        issues.push({ path: childPath, message: 'verified-private content must not be published' });
      }
      visit(value, childPath);
    }
  }

  visit(bundle, '');
  return issues;
}
