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
 * Отдельное публичное утверждение в подтверждение кейса (evidence note). Ссылки на источники,
 * даты и уровень уверенности живут только в приватной редакторской системе и здесь отклоняются.
 */
export const PublicationClaimSchema = v.strictObject({
  statement: TextSchema,
  status: PublicationStatusSchema,
  note: v.optional(TextSchema),
});
export type PublicationClaim = v.InferOutput<typeof PublicationClaimSchema>;
