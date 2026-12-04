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
      softwareRendering: false,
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

  it('keeps a hardware renderer in 3d', () => {
    const environment = createEnvironment({
      createCanvas: () => ({
        getContext: () => ({ renderer: 'ANGLE (Apple, ANGLE Metal Renderer)' }),
      }),
    });
    expect(detectCapabilities(environment).softwareRendering).toBe(false);
  });

  it('detects webgl without hardware acceleration', () => {
    const environment = createEnvironment({
      createCanvas: () => ({
        getContext: () => ({
          renderer: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device), SwiftShader driver)',
        }),
      }),
    });
    expect(detectCapabilities(environment)).toMatchObject({
      webgl: true,
      softwareRendering: true,
    });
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
    expect(capabilities.softwareRendering).toBe(false);
    expect(capabilities.reducedMotion).toBe(false);
  });

  it('reads reduced motion and save-data preferences', () => {
    const environment = createEnvironment({
      matchMedia: (query) => ({ matches: query.includes('reduce') }),
      navigator: { connection: { saveData: true } },
    });
    expect(detectCapabilities(environment)).toEqual({
      webgl: true,
      softwareRendering: false,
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
      softwareRendering: false,
      reducedMotion: false,
      saveData: false,
    });
  });

  it('uses the browser defaults when called without arguments', () => {
    expect(detectCapabilities().webgl).toBe(false);
  });
});
