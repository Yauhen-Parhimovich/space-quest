/**
 * Синтетические фикстуры, валидные по схеме, для тестов потребителей. Тексты намеренно
 * нейтральны и не должны использоваться как публичный контент.
 */
import type * as v from 'valibot';

import {
  CaseKind,
  CaseStudySchema,
  CompetencySchema,
  ContentBundleSchema,
  DemoKind,
  ExperienceSchema,
  LabExperimentSchema,
  ProfileSchema,
  ProjectSchema,
  ProjectStage,
  PublicationStatus,
  SectorSchema,
  SolutionSchema,
} from '../model';
import { parseContent } from '../validation';
import type {
  CaseStudy,
  Competency,
  ContentBundle,
  Experience,
  LabExperiment,
  Profile,
  Project,
  Sector,
  Solution,
} from '../model';

const publication = {
  status: PublicationStatus.ILLUSTRATIVE,
  demo: DemoKind.SYNTHETIC,
} as const;

export function createProfile(
  overrides: Partial<v.InferInput<typeof ProfileSchema>> = {},
): Profile {
  return parseContent(ProfileSchema, {
    name: 'Fixture Name',
    role: 'Fixture role',
    headline: 'Fixture headline',
    summary: 'Fixture summary',
    principles: ['Fixture principle'],
    location: 'Fixture location',
    education: 'Fixture education',
    languages: 'Fixture languages',
    contacts: [{ kind: 'email', value: 'fixture@example.com' }],
    publication,
    ...overrides,
  });
}

export function createExperience(
  overrides: Partial<v.InferInput<typeof ExperienceSchema>> = {},
): Experience {
  return parseContent(ExperienceSchema, {
    id: 'fixture-experience',
    organization: 'Fixture organization',
    role: 'Fixture role',
    period: { start: '2020-01', end: '2022-12' },
    summary: 'Fixture summary',
    responsibilities: ['Fixture responsibility'],
    caseIds: ['G-01'],
    publication,
    ...overrides,
  });
}

export function createCompetency(
  overrides: Partial<v.InferInput<typeof CompetencySchema>> = {},
): Competency {
  return parseContent(CompetencySchema, {
    id: 'fixture-competency',
    area: 'architecture',
    depth: 'core',
    label: 'Fixture competency',
    summary: 'Fixture summary',
    publication,
    ...overrides,
  });
}

export function createSolution(
  overrides: Partial<v.InferInput<typeof SolutionSchema>> = {},
): Solution {
  return parseContent(SolutionSchema, {
    id: 'S01',
    title: 'Fixture solution',
    summary: 'Fixture summary',
    competencyIds: ['fixture-competency'],
    publication,
    ...overrides,
  });
}

export function createLabExperiment(
  overrides: Partial<v.InferInput<typeof LabExperimentSchema>> = {},
): LabExperiment {
  return parseContent(LabExperimentSchema, {
    id: 'L01',
    slug: 'fixture-lab',
    title: 'Fixture lab',
    summary: 'Fixture summary',
    track: 'engineering',
    competencyIds: ['fixture-competency'],
    publication,
    ...overrides,
  });
}

export function createProject(
  overrides: Partial<v.InferInput<typeof ProjectSchema>> = {},
): Project {
  return parseContent(ProjectSchema, {
    id: 'fixture-project',
    title: 'Fixture project',
    summary: 'Fixture summary',
    links: [],
    publication,
    ...overrides,
  });
}

export function createCaseStudy(
  overrides: Partial<v.InferInput<typeof CaseStudySchema>> = {},
): CaseStudy {
  return parseContent(CaseStudySchema, {
    id: 'G-01',
    slug: 'fixture-case',
    kind: 'engineering',
    // Стадия обязательна у личного проекта и недопустима у коммерческого кейса.
    stage: overrides.kind === CaseKind.INDEPENDENT ? ProjectStage.PROTOTYPE : undefined,
    label: 'Fixture case',
    title: 'Fixture title',
    summary: 'Fixture summary',
    stack: ['TypeScript'],
    brief: { problem: 'Fixture problem', decision: 'Fixture decision', outcome: 'Fixture outcome' },
    engineering: {
      contribution: { role: 'Fixture role', boundaries: ['Fixture boundary'] },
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
  });
}

export function createSector(overrides: Partial<v.InferInput<typeof SectorSchema>> = {}): Sector {
  return parseContent(SectorSchema, {
    id: 'forge',
    name: 'FORGE',
    topic: 'Fixture topic',
    subtitle: 'Fixture subtitle',
    summary: 'Fixture summary',
    professionalSection: 'projects',
    ...overrides,
  });
}

export function createContentBundle(
  overrides: Partial<v.InferInput<typeof ContentBundleSchema>> = {},
): ContentBundle {
  return parseContent(ContentBundleSchema, {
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
  });
}
