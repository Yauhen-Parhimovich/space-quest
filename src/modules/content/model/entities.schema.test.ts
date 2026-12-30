import * as v from 'valibot';
import { describe, expect, it } from 'vitest';

import {
  CaseStudySchema,
  ContentBundleSchema,
  ExperienceSchema,
  ProfileSchema,
  PublicationClaimSchema,
  RelatedLinkSchema,
  SectorSchema,
} from '.';
import {
  createCaseStudy,
  createCompetency,
  createContentBundle,
  createExperience,
  createLabExperiment,
  createProfile,
  createProject,
  createSector,
  createSolution,
} from '../testing';

function getIssuePaths(schema: v.GenericSchema, input: unknown): string[] {
  const result = v.safeParse(schema, input);
  return result.success ? [] : result.issues.map((issue) => v.getDotPath(issue) ?? '');
}

describe('fixtures', () => {
  it('are valid against their schemas', () => {
    expect(() => {
      createProfile();
      createExperience();
      createCompetency();
      createSolution();
      createLabExperiment();
      createProject();
      createCaseStudy();
      createSector();
      createContentBundle();
    }).not.toThrow();
  });
});

describe('strict objects', () => {
  it('reject private editorial fields leaking into public content', () => {
    const claim = { statement: 'Claim', status: 'approved-public', sourceRef: 'KB §B.2' };
    expect(v.is(PublicationClaimSchema, claim)).toBe(false);
    expect(getIssuePaths(CaseStudySchema, { ...createCaseStudy(), confidence: 'high' })).toContain(
      'confidence',
    );
  });
});

describe('text', () => {
  it('trims and rejects blank text', () => {
    expect(createProfile({ name: '  Name  ' }).name).toBe('Name');
    expect(getIssuePaths(ProfileSchema, { ...createProfile(), headline: '   ' })).toEqual([
      'headline',
    ]);
  });
});

describe('CaseStudySchema', () => {
  it('matches the ID prefix to the case kind', () => {
    expect(createCaseStudy({ id: 'H-01', kind: 'independent' }).kind).toBe('independent');
    expect(v.is(CaseStudySchema, { ...createCaseStudy(), id: 'H-01' })).toBe(false);
  });

  it('requires a stage for independent cases only', () => {
    const { stage, ...independent } = createCaseStudy({ id: 'H-01', kind: 'independent' });
    expect(stage).toBe('prototype');
    expect(v.is(CaseStudySchema, independent)).toBe(false);
    expect(v.is(CaseStudySchema, { ...createCaseStudy(), stage: 'mvp' })).toBe(false);
  });

  it('rejects duplicate relations', () => {
    const input = { ...createCaseStudy(), solutionIds: ['S01', 'S01'] };
    expect(getIssuePaths(CaseStudySchema, input)).toEqual(['solutionIds']);
  });

  it('allows an empty stack but rejects duplicates', () => {
    expect(getIssuePaths(CaseStudySchema, { ...createCaseStudy(), stack: [] })).toEqual([]);
    const input = { ...createCaseStudy(), stack: ['Vue', 'Vue'] };
    expect(getIssuePaths(CaseStudySchema, input)).toEqual(['stack']);
  });

  it('rejects an unknown publication status', () => {
    const input = { ...createCaseStudy(), publication: { status: 'draft', demo: 'none' } };
    expect(getIssuePaths(CaseStudySchema, input)).toEqual(['publication.status']);
  });
});

describe('ExperienceSchema', () => {
  it('allows an open-ended period', () => {
    expect(createExperience({ period: { start: '2023-05' } }).period.end).toBeUndefined();
  });

  it.each([
    [{ start: '2023-05', end: '2023-04' }, 'period'],
    [{ start: '2023-13' }, 'period.start'],
  ])('rejects period %j', (period, path) => {
    expect(getIssuePaths(ExperienceSchema, { ...createExperience(), period })).toEqual([path]);
  });
});

describe('RelatedLinkSchema', () => {
  it('accepts internal semantic references and https links', () => {
    expect(
      v.is(RelatedLinkSchema, {
        kind: 'internal',
        label: 'Case',
        target: { type: 'case', id: 'G-02' },
      }),
    ).toBe(true);
    expect(
      v.is(RelatedLinkSchema, { kind: 'external', label: 'Site', href: 'https://example.com' }),
    ).toBe(true);
  });

  it.each([
    { kind: 'external', label: 'Site', href: 'http://example.com' },
    { kind: 'external', label: 'Script', href: 'javascript:alert(1)' },
    { kind: 'internal', label: 'Case', target: { type: 'case', id: 'S01' } },
    { kind: 'internal', label: 'Case', target: { type: 'repo', id: 'x' } },
  ])('rejects %j', (link) => {
    expect(v.is(RelatedLinkSchema, link)).toBe(false);
  });
});

describe('CaseStudySchema challenge', () => {
  const steps = ['one', 'two', 'three', 'four'];
  const right = { code: 'a', note: 'right' };
  const wrong = { code: 'b', note: 'wrong', violation: true };

  it.each([
    [{ steps }],
    [{ violation: { question: 'Where?', lines: [right, { code: '' }, wrong] } }],
  ])('accepts %j', (challenge) => {
    expect(getIssuePaths(CaseStudySchema, { ...createCaseStudy(), challenge })).toEqual([]);
  });

  it.each([
    [{}],
    [{ steps, violation: { question: 'Where?', lines: [right, wrong] } }],
    [{ violation: { question: 'Where?', lines: [right] } }],
    [{ violation: { question: 'Where?', lines: [wrong, wrong] } }],
    [{ violation: { question: 'Where?', lines: [{ code: 'no note' }, wrong] } }],
    [{ violation: { question: 'Where?', lines: [{ code: '', note: 'blank' }, wrong] } }],
  ])('rejects %j', (challenge) => {
    expect(getIssuePaths(CaseStudySchema, { ...createCaseStudy(), challenge })).not.toEqual([]);
  });
});

describe('ProfileSchema contacts', () => {
  it.each([
    [{ kind: 'email', value: 'not-an-email' }],
    [{ kind: 'telegram', value: 'name' }],
    [{ kind: 'link', label: 'Site', value: 'ftp://example.com' }],
  ])('rejects %j', (contact) => {
    expect(getIssuePaths(ProfileSchema, { ...createProfile(), contacts: [contact] })).not.toEqual(
      [],
    );
  });
});

describe('SectorSchema', () => {
  it('allows game-only sectors without a professional section', () => {
    const { professionalSection: _omitted, ...echo } = createSector({ id: 'echo', name: 'ECHO' });
    expect(v.is(SectorSchema, echo)).toBe(true);
  });
});

describe('ContentBundleSchema', () => {
  it('rejects an unsupported locale', () => {
    expect(getIssuePaths(ContentBundleSchema, { ...createContentBundle(), locale: 'de' })).toEqual([
      'locale',
    ]);
  });
});
