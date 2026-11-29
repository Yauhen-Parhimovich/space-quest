import * as v from 'valibot';

import {
  CaseStudyIdSchema,
  CompetencyIdSchema,
  ExperienceIdSchema,
  LabExperimentIdSchema,
  ProjectIdSchema,
  SectorIdSchema,
  SolutionIdSchema,
} from './ids.schema.ts';
import { HttpsUrlSchema, TextSchema } from './primitives.schema.ts';

/**
 * Семантическая ссылка на контентную сущность. Каждое приложение преобразует её в свой маршрут,
 * что и делает возможной навигацию Professional ↔ Universe без общих URL.
 */
export const EntityRefSchema = v.variant('type', [
  v.strictObject({ type: v.literal('case'), id: CaseStudyIdSchema }),
  v.strictObject({ type: v.literal('solution'), id: SolutionIdSchema }),
  v.strictObject({ type: v.literal('competency'), id: CompetencyIdSchema }),
  v.strictObject({ type: v.literal('lab'), id: LabExperimentIdSchema }),
  v.strictObject({ type: v.literal('experience'), id: ExperienceIdSchema }),
  v.strictObject({ type: v.literal('project'), id: ProjectIdSchema }),
  v.strictObject({ type: v.literal('sector'), id: SectorIdSchema }),
]);
export type EntityRef = v.InferOutput<typeof EntityRefSchema>;
export type EntityType = EntityRef['type'];

export const RelatedLinkSchema = v.variant('kind', [
  v.strictObject({ kind: v.literal('internal'), label: TextSchema, target: EntityRefSchema }),
  v.strictObject({ kind: v.literal('external'), label: TextSchema, href: HttpsUrlSchema }),
]);
export type RelatedLink = v.InferOutput<typeof RelatedLinkSchema>;
