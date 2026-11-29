import * as v from 'valibot';

import { CASE_ID_PREFIX } from './content.constants.ts';
import { CaseKind, CompetencyDepth, LabTrack, ProfessionalSection } from './content.enums.ts';
import {
  CaseStudyIdSchema,
  CompetencyAreaIdSchema,
  CompetencyIdSchema,
  ExperienceIdSchema,
  LabExperimentIdSchema,
  ProjectIdSchema,
  SectorIdSchema,
  SolutionIdSchema,
} from './ids.schema.ts';
import { RelatedLinkSchema } from './links.schema.ts';
import {
  HttpsUrlSchema,
  nonEmptyUniqueArray,
  SlugSchema,
  TextSchema,
  uniqueArray,
  YearMonthSchema,
} from './primitives.schema.ts';
import { PublicationClaimSchema, PublicationSchema } from './publication.schema.ts';

/**
 * Public content model. Every entity is locale-resolved (one bundle per locale) and uses strict
 * objects: unknown fields — e.g. a leaked private `sourceRef` — fail validation.
 * Relations are stored once, on the owning side (case → competencies/solutions/labs/sector);
 * reverse lookups are derived by the content pipeline.
 */

export const ContactSchema = v.variant('kind', [
  v.strictObject({ kind: v.literal('email'), value: v.pipe(v.string(), v.email()) }),
  v.strictObject({
    kind: v.literal('telegram'),
    value: v.pipe(v.string(), v.regex(/^@\w{5,32}$/u, 'Expected a Telegram handle like @name')),
  }),
  v.strictObject({ kind: v.literal('link'), label: TextSchema, value: HttpsUrlSchema }),
]);
export type Contact = v.InferOutput<typeof ContactSchema>;

export const ProfileSchema = v.strictObject({
  name: TextSchema,
  role: TextSchema,
  headline: TextSchema,
  summary: TextSchema,
  principles: nonEmptyUniqueArray(TextSchema),
  /** Where the author works from and the formats they are open to. */
  location: TextSchema,
  education: TextSchema,
  languages: TextSchema,
  contacts: uniqueArray(ContactSchema),
  publication: PublicationSchema,
});
export type Profile = v.InferOutput<typeof ProfileSchema>;

export const PeriodSchema = v.pipe(
  v.strictObject({ start: YearMonthSchema, end: v.optional(YearMonthSchema) }),
  v.check(
    ({ start, end }) => end === undefined || end >= start,
    'Period end must not precede its start',
  ),
);
export type Period = v.InferOutput<typeof PeriodSchema>;

export const ExperienceSchema = v.strictObject({
  id: ExperienceIdSchema,
  /** May be a neutral description until the employer name is cleared for publication. */
  organization: TextSchema,
  role: TextSchema,
  period: PeriodSchema,
  /** Scope of the role and the contribution in one or two sentences. */
  summary: TextSchema,
  responsibilities: nonEmptyUniqueArray(TextSchema),
  /** Decisions owned in the role and where that authority ends; only where it is confirmed. */
  authority: v.optional(nonEmptyUniqueArray(TextSchema)),
  caseIds: uniqueArray(CaseStudyIdSchema),
  publication: PublicationSchema,
});
export type Experience = v.InferOutput<typeof ExperienceSchema>;

export const CompetencyAreaSchema = v.strictObject({
  id: CompetencyAreaIdSchema,
  label: TextSchema,
});
export type CompetencyArea = v.InferOutput<typeof CompetencyAreaSchema>;

export const CompetencyDepthSchema = v.enum(CompetencyDepth);

export const CompetencySchema = v.strictObject({
  id: CompetencyIdSchema,
  area: CompetencyAreaIdSchema,
  depth: CompetencyDepthSchema,
  label: TextSchema,
  summary: TextSchema,
  publication: PublicationSchema,
});
export type Competency = v.InferOutput<typeof CompetencySchema>;

export const SolutionSchema = v.strictObject({
  id: SolutionIdSchema,
  title: TextSchema,
  summary: TextSchema,
  competencyIds: uniqueArray(CompetencyIdSchema),
  publication: PublicationSchema,
});
export type Solution = v.InferOutput<typeof SolutionSchema>;

export const LabExperimentSchema = v.strictObject({
  id: LabExperimentIdSchema,
  slug: SlugSchema,
  title: TextSchema,
  summary: TextSchema,
  track: v.enum(LabTrack),
  competencyIds: uniqueArray(CompetencyIdSchema),
  publication: PublicationSchema,
});
export type LabExperiment = v.InferOutput<typeof LabExperimentSchema>;

export const ProjectSchema = v.strictObject({
  id: ProjectIdSchema,
  title: TextSchema,
  summary: TextSchema,
  links: uniqueArray(RelatedLinkSchema),
  publication: PublicationSchema,
});
export type Project = v.InferOutput<typeof ProjectSchema>;

export const CaseStudySchema = v.pipe(
  v.strictObject({
    id: CaseStudyIdSchema,
    slug: SlugSchema,
    kind: v.enum(CaseKind),
    label: TextSchema,
    title: TextSchema,
    summary: TextSchema,
    stack: nonEmptyUniqueArray(TextSchema),
    /** Layer 1: the 30-second read. */
    brief: v.strictObject({ problem: TextSchema, decision: TextSchema, outcome: TextSchema }),
    /** Layer 2: technical depth with evidence notes. */
    engineering: v.strictObject({
      context: TextSchema,
      tradeoffs: uniqueArray(TextSchema),
      claims: uniqueArray(PublicationClaimSchema),
    }),
    /** Layer 3: hands-on exploration in the lab and the universe. */
    explore: v.strictObject({
      labIds: uniqueArray(LabExperimentIdSchema),
      sectorId: SectorIdSchema,
    }),
    competencyIds: uniqueArray(CompetencyIdSchema),
    solutionIds: uniqueArray(SolutionIdSchema),
    projectId: v.optional(ProjectIdSchema),
    related: uniqueArray(RelatedLinkSchema),
    publication: PublicationSchema,
  }),
  v.check(
    ({ id, kind }) => id.startsWith(CASE_ID_PREFIX[kind]),
    'Engineering cases use G-xx IDs, independent cases use H-xx IDs',
  ),
);
export type CaseStudy = v.InferOutput<typeof CaseStudySchema>;

export const ProfessionalSectionSchema = v.enum(ProfessionalSection);

export const SectorSchema = v.strictObject({
  id: SectorIdSchema,
  name: TextSchema,
  topic: TextSchema,
  summary: TextSchema,
  /** Absent for game-only sectors such as ECHO. */
  professionalSection: v.optional(ProfessionalSectionSchema),
});
export type Sector = v.InferOutput<typeof SectorSchema>;
