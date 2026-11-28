/**
 * Synthetic, schema-valid fixtures for consumer tests. Texts are deliberately neutral and must
 * never be used as public content.
 */
import type * as v from 'valibot'

import {
  CaseStudySchema,
  CompetencySchema,
  ContentBundleSchema,
  ExperienceSchema,
  LabExperimentSchema,
  ProfileSchema,
  ProjectSchema,
  SectorSchema,
  SolutionSchema,
  type CaseStudy,
  type Competency,
  type ContentBundle,
  type Experience,
  type LabExperiment,
  type Profile,
  type Project,
  type Sector,
  type Solution,
} from '../model'
import { parseContent } from '../validation'

const publication = { status: 'illustrative', demo: 'synthetic' } as const

export const createProfile = (
  overrides: Partial<v.InferInput<typeof ProfileSchema>> = {},
): Profile =>
  parseContent(ProfileSchema, {
    name: 'Fixture Name',
    role: 'Fixture role',
    headline: 'Fixture headline',
    summary: 'Fixture summary',
    principles: ['Fixture principle'],
    contacts: [{ kind: 'email', value: 'fixture@example.com' }],
    publication,
    ...overrides,
  })

export const createExperience = (
  overrides: Partial<v.InferInput<typeof ExperienceSchema>> = {},
): Experience =>
  parseContent(ExperienceSchema, {
    id: 'fixture-experience',
    organization: 'Fixture organization',
    role: 'Fixture role',
    period: { start: '2020-01', end: '2022-12' },
    responsibilities: ['Fixture responsibility'],
    caseIds: ['G-01'],
    publication,
    ...overrides,
  })

export const createCompetency = (
  overrides: Partial<v.InferInput<typeof CompetencySchema>> = {},
): Competency =>
  parseContent(CompetencySchema, {
    id: 'fixture-competency',
    area: 'architecture',
    depth: 'core',
    label: 'Fixture competency',
    summary: 'Fixture summary',
    publication,
    ...overrides,
  })

export const createSolution = (
  overrides: Partial<v.InferInput<typeof SolutionSchema>> = {},
): Solution =>
  parseContent(SolutionSchema, {
    id: 'S01',
    title: 'Fixture solution',
    summary: 'Fixture summary',
    competencyIds: ['fixture-competency'],
    publication,
    ...overrides,
  })

export const createLabExperiment = (
  overrides: Partial<v.InferInput<typeof LabExperimentSchema>> = {},
): LabExperiment =>
  parseContent(LabExperimentSchema, {
    id: 'L01',
    slug: 'fixture-lab',
    title: 'Fixture lab',
    summary: 'Fixture summary',
    track: 'engineering',
    competencyIds: ['fixture-competency'],
    publication,
    ...overrides,
  })

export const createProject = (
  overrides: Partial<v.InferInput<typeof ProjectSchema>> = {},
): Project =>
  parseContent(ProjectSchema, {
    id: 'fixture-project',
    title: 'Fixture project',
    summary: 'Fixture summary',
    links: [],
    publication,
    ...overrides,
  })

export const createCaseStudy = (
  overrides: Partial<v.InferInput<typeof CaseStudySchema>> = {},
): CaseStudy =>
  parseContent(CaseStudySchema, {
    id: 'G-01',
    slug: 'fixture-case',
    kind: 'engineering',
    label: 'Fixture case',
    title: 'Fixture title',
    summary: 'Fixture summary',
    stack: ['TypeScript'],
    brief: { problem: 'Fixture problem', decision: 'Fixture decision', outcome: 'Fixture outcome' },
    engineering: {
      context: 'Fixture context',
      tradeoffs: ['Fixture trade-off'],
      claims: [{ statement: 'Fixture claim', status: 'illustrative' }],
    },
    explore: { labIds: ['L01'], sectorId: 'forge' },
    competencyIds: ['fixture-competency'],
    solutionIds: ['S01'],
    related: [{ kind: 'internal', label: 'Fixture lab', target: { type: 'lab', id: 'L01' } }],
    publication,
    ...overrides,
  })

export const createSector = (overrides: Partial<v.InferInput<typeof SectorSchema>> = {}): Sector =>
  parseContent(SectorSchema, {
    id: 'forge',
    name: 'FORGE',
    topic: 'Fixture topic',
    summary: 'Fixture summary',
    professionalSection: 'projects',
    ...overrides,
  })

export const createContentBundle = (
  overrides: Partial<v.InferInput<typeof ContentBundleSchema>> = {},
): ContentBundle =>
  parseContent(ContentBundleSchema, {
    locale: 'ru',
    profile: createProfile(),
    experiences: [createExperience()],
    caseStudies: [createCaseStudy()],
    solutions: [createSolution()],
    competencyAreas: [{ id: 'architecture', label: 'Fixture area' }],
    competencies: [createCompetency()],
    labs: [createLabExperiment()],
    projects: [createProject()],
    sectors: [createSector()],
    ...overrides,
  })
