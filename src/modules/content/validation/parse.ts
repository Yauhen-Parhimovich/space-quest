import * as v from 'valibot'

import { ContentValidationError, type ContentIssue } from './errors.ts'

const toIssue = (issue: v.BaseIssue<unknown>): ContentIssue => ({
  path: v.getDotPath(issue) ?? '',
  message: issue.message,
})

/**
 * Validates `input` against a content schema and returns the typed (branded) output.
 * @throws {ContentValidationError} listing every issue, not only the first one.
 */
export function parseContent<TSchema extends v.GenericSchema>(
  schema: TSchema,
  input: unknown,
  source = 'content',
): v.InferOutput<TSchema> {
  const result = v.safeParse(schema, input)
  if (result.success) {
    return result.output
  }
  throw new ContentValidationError(source, result.issues.map(toIssue))
}
