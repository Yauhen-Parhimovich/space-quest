import * as v from 'valibot';

import { ContentValidationError } from './contentValidationError.ts';
import type { ContentIssue } from './validation.types.ts';

function toIssue(issue: v.BaseIssue<unknown>): ContentIssue {
  return { path: v.getDotPath(issue) ?? '', message: issue.message };
}

/**
 * Validates `input` against a content schema and returns the typed (branded) output.
 * @throws {ContentValidationError} listing every issue, not only the first one.
 */
export function parseContent<T extends v.GenericSchema>(
  schema: T,
  input: unknown,
  source = 'content',
): v.InferOutput<T> {
  const result = v.safeParse(schema, input);
  if (result.success) {
    return result.output;
  }
  throw new ContentValidationError(source, result.issues.map(toIssue));
}
