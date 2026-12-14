import { describe, expect, it } from 'vitest';

import { GalaxyBackdrop, StationBackdrop, VistaBackdrop } from '@modules/space-assets';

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

  it('leaves other backdrops static', () => {
    expect(buildFragmentShader(VistaBackdrop.PLANET)).toBeUndefined();
  });

  it('describes each scene with both scene functions', () => {
    for (const scene of Object.values(LIVE_SCENES)) {
      expect(scene).toMatch(/vec2 sceneWarp\(vec2 uv, float depth\)/);
      expect(scene).toMatch(/vec3 sceneFx\(vec3 col, vec2 uv, float depth\)/);
    }
  });
});
