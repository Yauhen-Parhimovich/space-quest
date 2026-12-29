import * as v from 'valibot';

import { CASE_ID_PREFIX, MIN_CHALLENGE_STEPS } from './content.constants.ts';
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
 * Публичная контентная модель. Каждая сущность разрешена по локали (один бандл на локаль) и
 * использует строгие объекты: неизвестные поля — например, утёкший приватный `sourceRef` —
 * не проходят валидацию. Связи хранятся один раз, на стороне владельца
 * (кейс → компетенции/решения/лаборатория/сектор); обратные связи выводит контентный пайплайн.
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
  /** Откуда работает автор и какие форматы рассматривает. */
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
  /** Может быть нейтральным описанием, пока название работодателя не разрешено к публикации. */
  organization: TextSchema,
  role: TextSchema,
  period: PeriodSchema,
  /** Масштаб роли и вклад в одном-двух предложениях. */
  summary: TextSchema,
  responsibilities: nonEmptyUniqueArray(TextSchema),
  /** Решения, которыми владеет роль, и где полномочия заканчиваются; только если подтверждено. */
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
    /** «Что вы видите»: одна строка о голограмме кейса в лаборатории Space (10.S8). */
    hologram: v.optional(TextSchema),
    /** Пустой — пока стек не подтверждён (статус `planned`). */
    stack: uniqueArray(TextSchema),
    /** Слой 1: чтение за 30 секунд. */
    brief: v.strictObject({ problem: TextSchema, decision: TextSchema, outcome: TextSchema }),
    /** Слой 2: техническая глубина с пометками о подтверждениях. */
    engineering: v.strictObject({
      context: TextSchema,
      tradeoffs: uniqueArray(TextSchema),
      claims: uniqueArray(PublicationClaimSchema),
    }),
    /**
     * Шаги челленджа «расставьте шаги» в Space в верном порядке (10.S4b); без поля миссия
     * спрашивает компромисс.
     */
    challenge: v.optional(
      v.strictObject({
        steps: v.pipe(
          uniqueArray(TextSchema),
          v.minLength(MIN_CHALLENGE_STEPS, 'Too few challenge steps to order'),
        ),
      }),
    ),
    /** Слой 3: практическое изучение в лаборатории и Space. */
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
  /** О каком навыке система: человеческая подпись под кодом на карте и в шапке станции. */
  subtitle: TextSchema,
  summary: TextSchema,
  /** Отсутствует у чисто игровых секторов, например ECHO. */
  professionalSection: v.optional(ProfessionalSectionSchema),
});
export type Sector = v.InferOutput<typeof SectorSchema>;
