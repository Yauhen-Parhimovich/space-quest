import { BuildMode, PublicationStatus, type ContentBundle } from '../model'
import type { ContentIssue } from '../validation'

/** Marks text that is still waiting for confirmed facts. Allowed in dev builds only. */
export const CONTENT_TODO_MARKER = 'TODO(content)'

export const hasContentTodo = (text: string): boolean => text.includes(CONTENT_TODO_MARKER)

const join = (path: string, key: string): string => (path === '' ? key : `${path}.${key}`)

/**
 * Publication gate. `verified-private` material must never reach the public source, in any
 * mode: hiding it in the UI is not enough. Release builds additionally reject `TODO(content)`.
 * `illustrative`, `planned` and `implemented-unverified` are public statuses rendered with
 * their badge, as required by the publication policy.
 */
export function checkPublication(bundle: ContentBundle, mode: BuildMode): ContentIssue[] {
  const issues: ContentIssue[] = []

  const visit = (node: unknown, path: string): void => {
    if (typeof node === 'string') {
      if (mode === BuildMode.Release && hasContentTodo(node)) {
        issues.push({ path, message: `Unresolved ${CONTENT_TODO_MARKER} in a release build` })
      }
      return
    }
    if (typeof node !== 'object' || node === null) {
      return
    }
    for (const [key, value] of Object.entries(node)) {
      const childPath = join(path, key)
      if (key === 'status' && value === PublicationStatus.VerifiedPrivate) {
        issues.push({ path: childPath, message: 'verified-private content must not be published' })
      }
      visit(value, childPath)
    }
  }

  visit(bundle, '')
  return issues
}
