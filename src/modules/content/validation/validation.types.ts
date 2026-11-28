export type ContentIssue = {
  /** Dot path to the offending value, e.g. `caseStudies.0.brief.problem`; empty for the root. */
  readonly path: string;
  readonly message: string;
};
