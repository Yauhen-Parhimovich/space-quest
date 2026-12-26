import { describe, expect, it } from 'vitest';

import { SectorId } from '@modules/content';
import { createCaseStudy, createContentBundle, createSector } from '@modules/content/testing';
import { LiveMode } from '@modules/live-backdrop';
import {
  NodeShape,
  QualityPreset,
  RenderMode,
  RenderPreference,
  SceneKind,
  SceneNodeKind,
} from '@modules/renderer';

import {
  buildGalaxyScene,
  checkCinematicShown,
  getLiveMode,
  getRenderSettings,
  getRovingIndex,
  parseRenderPreference,
} from './scene.utils.ts';

const content = createContentBundle({
  caseStudies: [
    createCaseStudy({ id: 'G-01', label: 'Forms', title: 'Forms title' }),
    createCaseStudy({ id: 'G-02', explore: { labIds: [], sectorId: 'asterion' } }),
    createCaseStudy({ id: 'H-01', kind: 'independent' }),
  ],
  sectors: [
    createSector({ id: 'forge', name: 'FORGE' }),
    createSector({ id: 'asterion', name: 'ASTERION' }),
    createSector({ id: 'relay', name: 'RELAY' }),
  ],
});

describe('buildGalaxyScene', () => {
  it('places systems by the galaxy layout', () => {
    const scene = buildGalaxyScene(content.sectors);

    expect(scene.kind).toBe(SceneKind.GALAXY);
    expect(scene.nodes.map((node) => [node.id, node.kind, node.label])).toEqual([
      ['forge', SceneNodeKind.SECTOR, 'FORGE'],
      ['asterion', SceneNodeKind.SECTOR, 'ASTERION'],
      ['relay', SceneNodeKind.SECTOR, 'RELAY'],
    ]);
    expect(scene.nodes[0]?.position).toEqual({ x: 0.3, y: 0.245, z: 0.2 });
    expect(scene.nodes[2]?.position).toEqual({ x: 0.74, y: 0.65, z: -0.1 });
    expect(scene.nodes.every((node) => node.shape === undefined)).toBe(true);
  });

  it('draws ECHO as a signal source', () => {
    const sectors = [
      createSector({ id: SectorId.FORGE, name: 'FORGE' }),
      createSector({ id: SectorId.ECHO, name: 'ECHO' }),
    ];

    expect(buildGalaxyScene(sectors).nodes.map((node) => node.shape)).toEqual([
      undefined,
      NodeShape.SIGNAL,
    ]);
  });
});

describe('getRenderSettings', () => {
  const desktop = {
    webgl: true,
    softwareRendering: false,
    reducedMotion: false,
    saveData: false,
    deviceMemoryGb: 8,
  };

  it('picks 3D on a capable device and 2D without WebGL', () => {
    expect(getRenderSettings(RenderPreference.AUTO, desktop)).toEqual({
      mode: RenderMode.FULL,
      quality: QualityPreset.HIGH,
      reducedMotion: false,
    });
    expect(getRenderSettings(RenderPreference.AUTO, { ...desktop, webgl: false }).mode).toBe(
      RenderMode.FLAT,
    );
  });

  it('follows a manual choice even without WebGL', () => {
    expect(getRenderSettings(RenderPreference.FLAT, desktop).mode).toBe(RenderMode.FLAT);
    expect(getRenderSettings(RenderPreference.LITE, desktop)).toMatchObject({
      mode: RenderMode.LITE,
      quality: QualityPreset.LOW,
    });
    expect(getRenderSettings(RenderPreference.FULL, { ...desktop, webgl: false }).mode).toBe(
      RenderMode.FULL,
    );
  });
});

describe('getLiveMode', () => {
  const settings = { quality: QualityPreset.HIGH, reducedMotion: false };

  it('follows the render mode', () => {
    expect(getLiveMode({ ...settings, mode: RenderMode.FULL })).toBe(LiveMode.FULL);
    expect(getLiveMode({ ...settings, mode: RenderMode.LITE })).toBe(LiveMode.LITE);
    expect(getLiveMode({ ...settings, mode: RenderMode.FLAT })).toBe(LiveMode.OFF);
  });

  it('stays static with reduced motion', () => {
    expect(getLiveMode({ ...settings, mode: RenderMode.FULL, reducedMotion: true })).toBe(
      LiveMode.OFF,
    );
  });
});

describe('parseRenderPreference', () => {
  it('reads a stored mode and falls back to auto', () => {
    expect(parseRenderPreference('lite')).toBe(RenderPreference.LITE);
    expect(parseRenderPreference(null)).toBe(RenderPreference.AUTO);
    expect(parseRenderPreference('vr')).toBe(RenderPreference.AUTO);
  });
});

describe('getRovingIndex', () => {
  it('moves along the labels in a ring and jumps to the ends', () => {
    expect(getRovingIndex('ArrowRight', 2, 3)).toBe(0);
    expect(getRovingIndex('ArrowDown', 0, 3)).toBe(1);
    expect(getRovingIndex('ArrowLeft', 0, 3)).toBe(2);
    expect(getRovingIndex('ArrowUp', 2, 3)).toBe(1);
    expect(getRovingIndex('Home', 2, 3)).toBe(0);
    expect(getRovingIndex('End', 0, 3)).toBe(2);
  });

  it('ignores other keys and an empty list', () => {
    expect(getRovingIndex('Enter', 0, 3)).toBeUndefined();
    expect(getRovingIndex('ArrowRight', 0, 0)).toBeUndefined();
  });
});

describe('checkCinematicShown', () => {
  const live = { mode: RenderMode.LITE, quality: QualityPreset.LOW, reducedMotion: false };

  it('plays the cinematic in a live scene while the setting is on', () => {
    expect(checkCinematicShown(true, live)).toBe(true);
    expect(checkCinematicShown(false, live)).toBe(false);
  });

  it('skips it in 2D and with reduced motion', () => {
    expect(checkCinematicShown(true, { ...live, mode: RenderMode.FLAT })).toBe(false);
    expect(checkCinematicShown(true, { ...live, reducedMotion: true })).toBe(false);
  });
});
