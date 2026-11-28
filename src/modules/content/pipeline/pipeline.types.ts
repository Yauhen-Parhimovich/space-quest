import type { ContentIssue } from '../validation';

export type LocalizeResult = {
  readonly value: unknown;
  readonly issues: readonly ContentIssue[];
};
