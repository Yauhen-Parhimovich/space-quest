import { Locale } from '../model'
import type { ContentIssue } from '../validation'

const LOCALES: readonly string[] = Object.values(Locale)

const LOCALE_KEYS: ReadonlySet<string> = new Set<string>(LOCALES)

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const join = (path: string, key: string): string => (path === '' ? key : `${path}.${key}`)

export interface LocalizeResult {
  readonly value: unknown
  readonly issues: readonly ContentIssue[]
}

/**
 * Resolves authored source content for one locale. Any object whose keys are locale codes is a
 * localized value (`{ ru: '…', en: '…' }`, or lists per locale) and is replaced by its entry for
 * `locale`; everything else — IDs, relations, statuses — is shared between locales by design.
 * A localized value must define every locale, so a missing translation fails the build.
 */
export function localize(source: unknown, locale: Locale): LocalizeResult {
  const issues: ContentIssue[] = []

  const visit = (node: unknown, path: string): unknown => {
    if (Array.isArray(node)) {
      return node.map((item: unknown, index) => visit(item, join(path, String(index))))
    }
    if (!isRecord(node)) {
      return node
    }
    const keys = Object.keys(node)
    const localeKeyCount = keys.filter((key) => LOCALE_KEYS.has(key)).length
    if (localeKeyCount === 0) {
      return Object.fromEntries(keys.map((key) => [key, visit(node[key], join(path, key))]))
    }
    if (localeKeyCount !== keys.length || localeKeyCount !== LOCALES.length) {
      issues.push({ path, message: `Localized value must define exactly: ${LOCALES.join(', ')}` })
      return undefined
    }
    return visit(node[locale], path)
  }

  return { value: visit(source, ''), issues }
}
