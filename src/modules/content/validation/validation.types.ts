export type ContentIssue = {
  /** Dot-путь к некорректному значению, например `caseStudies.0.brief.problem`; пусто для корня. */
  readonly path: string;
  readonly message: string;
};
