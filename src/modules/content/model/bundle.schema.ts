import * as v from 'valibot';

import {
  CaseStudySchema,
  CompetencyAreaSchema,
  CompetencySchema,
  ExperienceSchema,
  LabExperimentSchema,
  ProfileSchema,
  ProjectSchema,
  SectorSchema,
  SolutionSchema,
} from './entities.schema.ts';
import { LocaleSchema } from './locale.schema.ts';

/**
 * Весь публичный контент для одной локали. Только структурная валидация; ссылочную
 * целостность и гейтинг публикации обеспечивает контентный пайплайн.
 */
export const ContentBundleSchema = v.strictObject({
  locale: LocaleSchema,
  profile: ProfileSchema,
  experiences: v.array(ExperienceSchema),
  caseStudies: v.array(CaseStudySchema),
  solutions: v.array(SolutionSchema),
  competencyAreas: v.array(CompetencyAreaSchema),
  competencies: v.array(CompetencySchema),
  labs: v.array(LabExperimentSchema),
  projects: v.array(ProjectSchema),
  sectors: v.array(SectorSchema),
});
export type ContentBundle = v.InferOutput<typeof ContentBundleSchema>;
