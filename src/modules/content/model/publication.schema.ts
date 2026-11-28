import * as v from 'valibot';

import { DemoKind, PublicationStatus } from './content.enums.ts';
import { TextSchema } from './primitives.schema.ts';

export const PublicationStatusSchema = v.enum(PublicationStatus);

export const DemoKindSchema = v.enum(DemoKind);

export const PublicationSchema = v.strictObject({
  status: PublicationStatusSchema,
  demo: DemoKindSchema,
});
export type Publication = v.InferOutput<typeof PublicationSchema>;

/**
 * A single public statement backing a case (evidence note). Source references, dates and
 * confidence live only in the private editorial system and are rejected here.
 */
export const PublicationClaimSchema = v.strictObject({
  statement: TextSchema,
  status: PublicationStatusSchema,
  note: v.optional(TextSchema),
});
export type PublicationClaim = v.InferOutput<typeof PublicationClaimSchema>;
