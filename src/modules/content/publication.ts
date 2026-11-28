import * as v from 'valibot'

import { TextSchema } from './primitives.ts'

/**
 * - `verified-private` — confirmed, but not cleared for publication.
 * - `approved-public` — confirmed and cleared for publication.
 * - `illustrative` — neutral synthetic demonstration.
 * - `planned` — intended, not implemented.
 * - `implemented-unverified` — implementation claimed, real-world use not verified.
 */
export const PUBLICATION_STATUSES = [
  'verified-private',
  'approved-public',
  'illustrative',
  'planned',
  'implemented-unverified',
] as const
export const PublicationStatusSchema = v.picklist(PUBLICATION_STATUSES)
export type PublicationStatus = v.InferOutput<typeof PublicationStatusSchema>

/** How the material is presented: real, an interactive demo, or synthetic data (DEMO / SYNTHETIC badges). */
export const DEMO_KINDS = ['none', 'demo', 'synthetic'] as const
export const DemoKindSchema = v.picklist(DEMO_KINDS)
export type DemoKind = v.InferOutput<typeof DemoKindSchema>

export const PublicationSchema = v.strictObject({
  status: PublicationStatusSchema,
  demo: DemoKindSchema,
})
export type Publication = v.InferOutput<typeof PublicationSchema>

/**
 * A single public statement backing a case (evidence note). Source references, dates and
 * confidence live only in the private editorial system and are rejected here.
 */
export const PublicationClaimSchema = v.strictObject({
  statement: TextSchema,
  status: PublicationStatusSchema,
  note: v.optional(TextSchema),
})
export type PublicationClaim = v.InferOutput<typeof PublicationClaimSchema>
