import * as v from 'valibot';

import { CompetencyAreaId, SectorId } from './content.enums.ts';
import { SlugSchema } from './primitives.schema.ts';

/**
 * Stable identifiers from the knowledge base. Branded so that, for example, a `SolutionId`
 * can never be passed where a `CaseStudyId` is expected.
 */

/** `G-01…` — commercial engineering case; `H-01…` — independent (personal) project case. */
export const CaseStudyIdSchema = v.pipe(
  v.string(),
  v.regex(/^[GH]-\d{2}$/u, 'Expected a case ID like G-01 or H-01'),
  v.brand('CaseStudyId'),
);
export type CaseStudyId = v.InferOutput<typeof CaseStudyIdSchema>;

/** `S01…S23` — engineering solution. */
export const SolutionIdSchema = v.pipe(
  v.string(),
  v.regex(/^S\d{2}$/u, 'Expected a solution ID like S01'),
  v.brand('SolutionId'),
);
export type SolutionId = v.InferOutput<typeof SolutionIdSchema>;

/** `L01…` — lab experiment. */
export const LabExperimentIdSchema = v.pipe(
  v.string(),
  v.regex(/^L\d{2}$/u, 'Expected a lab experiment ID like L01'),
  v.brand('LabExperimentId'),
);
export type LabExperimentId = v.InferOutput<typeof LabExperimentIdSchema>;

export const CompetencyIdSchema = v.pipe(SlugSchema, v.brand('CompetencyId'));
export type CompetencyId = v.InferOutput<typeof CompetencyIdSchema>;

export const ExperienceIdSchema = v.pipe(SlugSchema, v.brand('ExperienceId'));
export type ExperienceId = v.InferOutput<typeof ExperienceIdSchema>;

export const ProjectIdSchema = v.pipe(SlugSchema, v.brand('ProjectId'));
export type ProjectId = v.InferOutput<typeof ProjectIdSchema>;

export const SectorIdSchema = v.enum(SectorId);

export const CompetencyAreaIdSchema = v.enum(CompetencyAreaId);
