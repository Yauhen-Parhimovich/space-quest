import * as v from 'valibot';
import { describe, expect, it } from 'vitest';

import {
  CaseStudyIdSchema,
  CompetencyIdSchema,
  LabExperimentIdSchema,
  SectorIdSchema,
  SolutionIdSchema,
} from '.';

function accepts(schema: v.GenericSchema, value: unknown): boolean {
  return v.is(schema, value);
}

describe('stable IDs', () => {
  it.each(['G-01', 'G-06', 'H-01'])('accepts case ID %s', (id) => {
    expect(accepts(CaseStudyIdSchema, id)).toBe(true);
  });

  it.each(['G-1', 'g-01', 'X-01', 'G01', 'G-001', ''])('rejects case ID %j', (id) => {
    expect(accepts(CaseStudyIdSchema, id)).toBe(false);
  });

  it.each([
    [SolutionIdSchema, 'S01', 'S1'],
    [SolutionIdSchema, 'S23', 'G-01'],
    [LabExperimentIdSchema, 'L01', 'L-01'],
    [CompetencyIdSchema, 'type-safety', 'Type Safety'],
    [CompetencyIdSchema, 'ui', 'ui-'],
    [SectorIdSchema, 'forge', 'pluto'],
  ])('%#: accepts %j, rejects %j', (schema, valid, invalid) => {
    expect(accepts(schema, valid)).toBe(true);
    expect(accepts(schema, invalid)).toBe(false);
  });

  it('rejects non-string values', () => {
    expect(accepts(CaseStudyIdSchema, 1)).toBe(false);
    expect(accepts(SectorIdSchema, null)).toBe(false);
  });
});
