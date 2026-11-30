import { describe, expect, it } from 'vitest';

import { detectCapabilities } from './capability.utils.ts';
import type { CapabilityEnvironment } from '../model';

function createEnvironment(overrides: Partial<CapabilityEnvironment> = {}): CapabilityEnvironment {
  return {
    matchMedia: () => ({ matches: false }),
    navigator: { hardwareConcurrency: 8, deviceMemory: 8 },
    createCanvas: () => ({ getContext: (contextId) => (contextId === 'webgl2' ? {} : null) }),
    ...overrides,
  };
}

describe('detectCapabilities', () => {
  it('reports webgl, motion and device hints from the environment', () => {
    expect(detectCapabilities(createEnvironment())).toEqual({
      webgl: true,
      reducedMotion: false,
      saveData: false,
      deviceMemoryGb: 8,
      cpuCores: 8,
    });
  });

  it('falls back to webgl1 when webgl2 is missing', () => {
    const environment = createEnvironment({
      createCanvas: () => ({ getContext: (contextId) => (contextId === 'webgl' ? {} : null) }),
    });
    expect(detectCapabilities(environment).webgl).toBe(true);
  });

  it('treats a throwing canvas or media query as unsupported', () => {
    const environment = createEnvironment({
      createCanvas: () => {
        throw new Error('blocked');
      },
      matchMedia: () => {
        throw new Error('blocked');
      },
    });
    const capabilities = detectCapabilities(environment);
    expect(capabilities.webgl).toBe(false);
    expect(capabilities.reducedMotion).toBe(false);
  });

  it('reads reduced motion and save-data preferences', () => {
    const environment = createEnvironment({
      matchMedia: (query) => ({ matches: query.includes('reduce') }),
      navigator: { connection: { saveData: true } },
    });
    expect(detectCapabilities(environment)).toEqual({
      webgl: true,
      reducedMotion: true,
      saveData: true,
    });
  });

  it('ignores invalid device hints', () => {
    const environment = createEnvironment({
      navigator: { hardwareConcurrency: 0, deviceMemory: Number.NaN },
    });
    const capabilities = detectCapabilities(environment);
    expect(capabilities).not.toHaveProperty('cpuCores');
    expect(capabilities).not.toHaveProperty('deviceMemoryGb');
  });

  it('is conservative without an environment', () => {
    expect(detectCapabilities({})).toEqual({
      webgl: false,
      reducedMotion: false,
      saveData: false,
    });
  });

  it('uses the browser defaults when called without arguments', () => {
    expect(detectCapabilities().webgl).toBe(false);
  });
});
