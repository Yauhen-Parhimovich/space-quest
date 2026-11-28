export interface ContentIssue {
  /** Dot path to the offending value, e.g. `caseStudies.0.brief.problem`; empty for the root. */
  readonly path: string
  readonly message: string
}

/** Thrown when content does not satisfy its contract. */
export class ContentValidationError extends Error {
  override readonly name = 'ContentValidationError'
  readonly source: string
  readonly issues: readonly ContentIssue[]

  constructor(source: string, issues: readonly ContentIssue[]) {
    const details = issues.map(
      ({ path, message }) => `  - ${path === '' ? '<root>' : path}: ${message}`,
    )
    super([`Invalid content in ${source}:`, ...details].join('\n'))
    this.source = source
    this.issues = issues
  }
}
