import { describe, expect, it } from 'vitest';

import { ContentValidationError, parseContent, ProfileSchema } from '..';
import { createProfile } from '../testing';

describe('parseContent', () => {
  it('returns the parsed output', () => {
    const profile = createProfile();
    expect(parseContent(ProfileSchema, profile)).toEqual(profile);
  });

  it('throws ContentValidationError listing every issue with its path', () => {
    const input = { ...createProfile(), name: '', principles: [] };
    let error: unknown;
    try {
      parseContent(ProfileSchema, input, 'ru/profile.yaml');
    } catch (caught) {
      error = caught;
    }
    expect(error).toBeInstanceOf(ContentValidationError);
    if (!(error instanceof ContentValidationError)) {
      return;
    }
    expect(error.source).toBe('ru/profile.yaml');
    expect(error.issues.map(({ path }) => path)).toEqual(['name', 'principles']);
    expect(error.message).toContain('ru/profile.yaml');
    expect(error.message).toContain('- name:');
  });

  it('reports root-level issues', () => {
    expect(() => parseContent(ProfileSchema, null)).toThrow(/<root>/u);
  });
});
