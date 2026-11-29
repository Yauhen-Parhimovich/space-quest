import type { ContentIssue } from './validation.types.ts';

/** Выбрасывается, когда контент не соответствует контракту. */
export class ContentValidationError extends Error {
  override readonly name = 'ContentValidationError';
  readonly source: string;
  readonly issues: readonly ContentIssue[];

  constructor(source: string, issues: readonly ContentIssue[]) {
    const details = issues.map(
      ({ path, message }) => `  - ${path === '' ? '<root>' : path}: ${message}`,
    );
    super([`Invalid content in ${source}:`, ...details].join('\n'));
    this.source = source;
    this.issues = issues;
  }
}
