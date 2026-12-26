import { describe, expect, it } from 'vitest';

import { QualityPreset, RenderMode, RenderPreference } from '../model';
import { getAutoRenderMode, getQualityPreset, resolveRenderMode } from './renderMode.utils.ts';
import type { RenderCapabilities } from '../model';

const strongDevice: RenderCapabilities = {
  webgl: true,
  softwareRendering: false,
  reducedMotion: false,
  saveData: false,
  deviceMemoryGb: 8,
  cpuCores: 8,
};
const noWebgl: RenderCapabilities = { ...strongDevice, webgl: false };

describe('getAutoRenderMode', () => {
  it('picks 3d on a capable device', () => {
    expect(getAutoRenderMode(strongDevice)).toBe(RenderMode.FULL);
  });

  it('picks 3d when the browser hides device hints', () => {
    expect(
      getAutoRenderMode({
        webgl: true,
        softwareRendering: false,
        reducedMotion: false,
        saveData: false,
      }),
    ).toBe(RenderMode.FULL);
  });

  it.each([
    ['low memory', { ...strongDevice, deviceMemoryGb: 2 }],
    ['few cores', { ...strongDevice, cpuCores: 2 }],
    ['save-data', { ...strongDevice, saveData: true }],
  ])('picks lite on %s', (_, capabilities) => {
    expect(getAutoRenderMode(capabilities)).toBe(RenderMode.LITE);
  });

  it('picks 2d without webgl', () => {
    expect(getAutoRenderMode(noWebgl)).toBe(RenderMode.FLAT);
  });

  it('picks 2d when webgl runs without hardware acceleration', () => {
    expect(getAutoRenderMode({ ...strongDevice, softwareRendering: true })).toBe(RenderMode.FLAT);
  });

  it('does not downgrade for reduced motion alone', () => {
    expect(getAutoRenderMode({ ...strongDevice, reducedMotion: true })).toBe(RenderMode.FULL);
  });
});

describe('resolveRenderMode', () => {
  it('follows auto detection', () => {
    expect(
      resolveRenderMode({ preference: RenderPreference.AUTO, capabilities: strongDevice }),
    ).toBe(RenderMode.FULL);
  });

  it('respects a manual override', () => {
    expect(
      resolveRenderMode({ preference: RenderPreference.FLAT, capabilities: strongDevice }),
    ).toBe(RenderMode.FLAT);
    expect(
      resolveRenderMode({
        preference: RenderPreference.FULL,
        capabilities: { ...strongDevice, cpuCores: 2 },
      }),
    ).toBe(RenderMode.FULL);
  });

  it('keeps a manual choice without webgl', () => {
    expect(resolveRenderMode({ preference: RenderPreference.FULL, capabilities: noWebgl })).toBe(
      RenderMode.FULL,
    );
    expect(resolveRenderMode({ preference: RenderPreference.AUTO, capabilities: noWebgl })).toBe(
      RenderMode.FLAT,
    );
  });

  it('degrades past failed modes down to 2d', () => {
    const base = { preference: RenderPreference.FULL, capabilities: strongDevice };
    expect(resolveRenderMode({ ...base, failedModes: [RenderMode.FULL] })).toBe(RenderMode.LITE);
    expect(resolveRenderMode({ ...base, failedModes: [RenderMode.FULL, RenderMode.LITE] })).toBe(
      RenderMode.FLAT,
    );
    expect(resolveRenderMode({ ...base, failedModes: [RenderMode.FLAT] })).toBe(RenderMode.FULL);
  });

  it('keeps 2d even if it was reported as failed', () => {
    expect(
      resolveRenderMode({
        preference: RenderPreference.FLAT,
        capabilities: strongDevice,
        failedModes: [RenderMode.FLAT],
      }),
    ).toBe(RenderMode.FLAT);
  });
});

describe('getQualityPreset', () => {
  it('gives high quality to 3d on a strong device', () => {
    expect(getQualityPreset(RenderMode.FULL, strongDevice)).toBe(QualityPreset.HIGH);
  });

  it('gives medium quality to 3d on a mid-range device', () => {
    expect(getQualityPreset(RenderMode.FULL, { ...strongDevice, deviceMemoryGb: 4 })).toBe(
      QualityPreset.MEDIUM,
    );
  });

  it.each([RenderMode.LITE, RenderMode.FLAT])('gives low quality to %s', (mode) => {
    expect(getQualityPreset(mode, strongDevice)).toBe(QualityPreset.LOW);
  });
});
