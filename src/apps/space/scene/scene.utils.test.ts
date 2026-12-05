import { afterEach, describe, expect, it } from 'vitest';

import { SectorId } from '@modules/content';
import { createCaseStudy, createContentBundle, createSector } from '@modules/content/testing';
import {
  NodeShape,
  QualityPreset,
  RenderMode,
  RenderPreference,
  SceneKind,
  SceneNodeKind,
} from '@modules/renderer';

import { SECTOR_BODIES, STATION_SECTOR_ID } from './scene.constants.ts';
import {
  buildCameraRequest,
  buildGalaxyScene,
  buildSectorScene,
  getOrbitPoint,
  getRenderSettings,
  getSectorObjects,
  parseRenderPreference,
  recordRenderFailure,
  resetRenderFailures,
} from './scene.utils.ts';

const station = { title: 'Station title', lead: 'Station lead' };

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

describe('getOrbitPoint', () => {
  it('starts at the top and goes clockwise', () => {
    expect(getOrbitPoint(0, 4, 0.4)).toEqual({ x: 0.5, y: 0.09999999999999998, z: 0 });
    expect(getOrbitPoint(1, 4, 0.4).x).toBeCloseTo(0.9);
    expect(getOrbitPoint(2, 4, 0.4).y).toBeCloseTo(0.9);
  });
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
    expect(scene.nodes[0]?.position).toEqual({ x: 0.27, y: 0.34, z: 0.2 });
    expect(scene.nodes[2]?.position).toEqual({ x: 0.89, y: 0.79, z: -0.1 });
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

describe('getSectorObjects', () => {
  it('lists the missions of the sector cases', () => {
    expect(getSectorObjects(content, 'forge', station)).toEqual([
      {
        id: 'G-01',
        kind: SceneNodeKind.MISSION,
        label: 'Forms',
        title: 'Forms title',
        summary: 'Fixture summary',
        path: '/mission/G-01',
      },
      expect.objectContaining({ id: 'H-01', path: '/mission/H-01' }),
    ]);
    expect(getSectorObjects(content, 'relay', station)).toEqual([]);
  });

  it('puts the research station first in its sector', () => {
    const objects = getSectorObjects(content, 'asterion', station);

    expect(objects.map((item) => [item.id, item.kind, item.path])).toEqual([
      ['station', SceneNodeKind.STATION, '/station'],
      ['G-02', SceneNodeKind.MISSION, '/mission/G-02'],
    ]);
    expect(objects[0]?.title).toBe('Station title');
  });
});

describe('SECTOR_BODIES', () => {
  it('gives every planet its own character', () => {
    const planets = Object.entries(SECTOR_BODIES)
      .filter(([id]) => id !== STATION_SECTOR_ID)
      .map(([, body]) => body);
    const looks = planets.map(
      (body) => `${body.surface ?? ''}:${String(body.clouds)}:${String(body.rings)}`,
    );

    expect(planets.every((body) => body.surface !== undefined)).toBe(true);
    expect(new Set(planets.map((body) => body.seed)).size).toBe(planets.length);
    expect(new Set(looks).size).toBeGreaterThanOrEqual(4);
  });
});

describe('buildSectorScene', () => {
  it('orbits the objects around the sector body', () => {
    const scene = buildSectorScene('forge', getSectorObjects(content, 'forge', station));

    expect(scene).toMatchObject({
      kind: SceneKind.SECTOR,
      focusId: 'forge',
      body: SECTOR_BODIES.forge,
    });
    expect(scene.nodes.map((node) => node.position)).toEqual([
      getOrbitPoint(0, 2),
      getOrbitPoint(1, 2),
    ]);
  });

  it('turns missions into different small bodies and leaves the station as is', () => {
    const missions = getSectorObjects(content, 'forge', station);
    const forge = buildSectorScene('forge', missions);
    const asterion = buildSectorScene('asterion', getSectorObjects(content, 'asterion', station));

    expect(forge.nodes.map((node) => [node.shape, node.seed])).toEqual([
      [NodeShape.MOON, 0],
      [NodeShape.ASTEROID, 1],
    ]);
    expect(asterion.nodes[0]).not.toHaveProperty('shape');
  });

  it('draws the station sector as a station with its lights', () => {
    const lights = { bays: ['#9fb4d6'], beacon: '#c9c4d6' };

    expect(buildSectorScene('asterion', [], lights)).toMatchObject({
      kind: SceneKind.STATION,
      lights,
    });
    expect(buildSectorScene('forge', [], lights)).not.toHaveProperty('lights');
  });
});

describe('buildCameraRequest', () => {
  it('asks for an overview without a target and a flight with it', () => {
    expect(buildCameraRequest()).toEqual({ transition: 'flight' });
    expect(buildCameraRequest('forge')).toEqual({ targetId: 'forge', transition: 'flight' });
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

  afterEach(() => {
    resetRenderFailures();
  });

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

  it('follows a manual choice but never turns on WebGL without it', () => {
    expect(getRenderSettings(RenderPreference.FLAT, desktop).mode).toBe(RenderMode.FLAT);
    expect(getRenderSettings(RenderPreference.LITE, desktop)).toMatchObject({
      mode: RenderMode.LITE,
      quality: QualityPreset.LOW,
    });
    expect(getRenderSettings(RenderPreference.FULL, { ...desktop, webgl: false }).mode).toBe(
      RenderMode.FLAT,
    );
  });

  it('skips modes that already failed in this tab', () => {
    recordRenderFailure(RenderMode.FULL);
    expect(getRenderSettings(RenderPreference.AUTO, desktop).mode).toBe(RenderMode.LITE);
    recordRenderFailure(RenderMode.LITE);
    expect(getRenderSettings(RenderPreference.AUTO, desktop)).toMatchObject({
      mode: RenderMode.FLAT,
      quality: QualityPreset.LOW,
    });
  });
});

describe('parseRenderPreference', () => {
  it('reads a stored mode and falls back to auto', () => {
    expect(parseRenderPreference('lite')).toBe(RenderPreference.LITE);
    expect(parseRenderPreference(null)).toBe(RenderPreference.AUTO);
    expect(parseRenderPreference('vr')).toBe(RenderPreference.AUTO);
  });
});
