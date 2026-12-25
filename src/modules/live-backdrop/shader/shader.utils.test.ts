import { describe, expect, it } from 'vitest';

import {
  FlightLayer,
  GalaxyBackdrop,
  RoomBackdrop,
  SPACE_ASSETS,
  SPACE_BACKDROPS,
  StationBackdrop,
  VistaBackdrop,
} from '@modules/space-assets';

import { LIVE_SCENES } from './scenes.constants.ts';
import { buildFragmentShader } from './shader.utils.ts';

describe('live shader', () => {
  it('builds the fragment shader of a live scene', () => {
    for (const backdrop of [
      GalaxyBackdrop.SYSTEM,
      StationBackdrop.FORGE,
      StationBackdrop.ECHO,
      StationBackdrop.HELIX,
      StationBackdrop.CHRONOS,
      StationBackdrop.ASTERION,
      StationBackdrop.NEXUS,
      StationBackdrop.RELAY,
      VistaBackdrop.PLANET,
      RoomBackdrop.LAB,
      RoomBackdrop.CASE_G01,
      RoomBackdrop.CASE_G02,
      RoomBackdrop.CASE_G03,
      RoomBackdrop.CASE_G04,
      RoomBackdrop.CASE_G05,
      RoomBackdrop.CASE_G06,
      RoomBackdrop.CASE_H01,
      RoomBackdrop.CASE_H02,
      RoomBackdrop.CASE_H03,
      RoomBackdrop.CASE_H04,
    ]) {
      const source = buildFragmentShader(backdrop) ?? '';
      expect(source).toContain('vec2 sceneWarp(');
      expect(source).toContain('vec3 sceneFx(');
      expect(source).toContain('void main()');
      expect(source).toContain('vec3 liveEffects(');
      expect(source).toContain('uniform vec4 uFx[48];');
      // Глубины планов подставлены из констант числами GLSL.
      expect(source).toContain('const float NEAR = 0.8;');
    }
  });

  it('leaves ids without a scene static', () => {
    // Все фоны 9.R16 живые; без сцены — новые комнаты до разметки слоёв и не фоны.
    expect(buildFragmentShader(FlightLayer.SKY)).toBeUndefined();
  });

  it('has a scene exactly for backdrops with a live mask or a flat live scene', () => {
    const live = SPACE_BACKDROPS.filter(
      (backdrop) =>
        backdrop.live === true ||
        SPACE_ASSETS.some((asset) => asset.id === backdrop.id && asset.liveMask !== undefined),
    ).map((backdrop) => backdrop.id);
    expect(Object.keys(LIVE_SCENES).toSorted()).toEqual(live.toSorted());
  });

  it('describes each scene with both scene functions', () => {
    for (const scene of Object.values(LIVE_SCENES)) {
      expect(scene).toMatch(/vec2 sceneWarp\(vec2 uv, float depth\)/);
      expect(scene).toMatch(/vec3 sceneFx\(vec3 col, vec2 uv, float depth\)/);
    }
  });
});
