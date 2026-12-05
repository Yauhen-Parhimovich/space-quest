import {
  AdditiveBlending,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from 'three';
import type { MeshStandardMaterialParameters, Texture } from 'three';

import { createRandom, NodeShape } from '@modules/renderer';

import {
  ASTEROID_LOOK,
  ATMOSPHERE_OPACITY,
  HALO_SCALE,
  MAP_SPIN_STEP,
  MOON_LOOK,
  SIGNAL_LOOK,
  TARGET_EMISSIVE_INTENSITY,
} from '../model';
import { createGlowMaterial } from './bodies.ts';
import type { ThreeQuality } from '../model';

/**
 * Малые тела на орбите и особые объекты карты (`SceneNode.shape`). Каждое тело — свои геометрии и
 * материалы: оно принадлежит сцене и освобождается вместе с ней (карта луны — нет: ею владеет
 * загрузчик ассетов). Выделение подсвечивает поверхность тела цветом цели.
 */

/** Тело на сцене и его поверхность — её свечение меняет выделение, в неё ложится карта луны. */
export type SmallBody = {
  object: Group;
  surface: MeshStandardMaterial;
  /**
   * Выделение: поверхность светится цветом цели `color`, сила свечения × `glow` (при bloom — ярче
   * порога); снятое — возвращает своё свечение.
   */
  highlight: (target: boolean, color: string, glow?: number) => void;
  /** Карта поверхности (у луны); у других тел не вызывается. */
  setMap: (map: Texture) => void;
};

/**
 * Поверхность тела и управление ею: свечение без выделения запоминается при создании, к нему
 * возвращается снятое выделение.
 */
function createSurface(parameters: MeshStandardMaterialParameters): Omit<SmallBody, 'object'> {
  const surface = new MeshStandardMaterial(parameters);
  const emissive = surface.emissive.clone();
  const { emissiveIntensity } = surface;
  return {
    surface,
    highlight: (target, color, glow = 1) => {
      surface.emissive.set(target ? color : emissive);
      surface.emissiveIntensity = target ? TARGET_EMISSIVE_INTENSITY * glow : emissiveIntensity;
    },
    setMap: (map) => {
      surface.map = map;
      surface.needsUpdate = true;
    },
  };
}

function getRockParameters(
  look: { color: string; emissive: string; emissiveIntensity: number; roughness: number },
  flatShading: boolean,
): MeshStandardMaterialParameters {
  return {
    color: look.color,
    emissive: look.emissive,
    emissiveIntensity: look.emissiveIntensity,
    roughness: look.roughness,
    metalness: 0,
    flatShading,
  };
}

/** Луна: шар, повёрнутый по зерну — одна карта у разных лун смотрит к зрителю разной стороной. */
function buildMoon(radius: number, quality: ThreeQuality, seed: number): SmallBody {
  const width = Math.max(MOON_LOOK.minSegments, quality.segments / 2);
  const controls = createSurface(getRockParameters(MOON_LOOK, false));
  const sphere = new Mesh(
    new SphereGeometry(radius, width, Math.max(4, width / 2)),
    controls.surface,
  );
  sphere.rotation.y = seed * MAP_SPIN_STEP;
  const moon = new Group();
  moon.add(sphere);
  return { object: moon, ...controls };
}

/**
 * Астероид: икосаэдр, вершины которого смещены по направлению — у совпадающих вершин соседних
 * граней одно смещение, поверхность без щелей; форма и наклон — от зерна.
 */
function buildAsteroid(radius: number, quality: ThreeQuality, seed: number): SmallBody {
  const random = createRandom(seed + 1);
  const { detail } = ASTEROID_LOOK;
  const geometry = new IcosahedronGeometry(
    radius,
    quality.segments >= detail.fineFromSegments ? detail.fine : detail.coarse,
  );
  const waves = Array.from({ length: ASTEROID_LOOK.waves }, () => ({
    axis: new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize(),
    frequency: 2 + random() * 3,
    phase: random() * Math.PI * 2,
  }));
  const squash = new Vector3(
    1,
    ASTEROID_LOOK.squash + random() * (1 - ASTEROID_LOOK.squash),
    ASTEROID_LOOK.squash + random() * (1 - ASTEROID_LOOK.squash),
  );
  const position = geometry.getAttribute('position');
  const vertex = new Vector3();
  for (let index = 0; index < position.count; index += 1) {
    vertex.fromBufferAttribute(position, index).normalize();
    const bump = waves.reduce(
      (sum, wave) => sum + Math.sin(vertex.dot(wave.axis) * wave.frequency + wave.phase),
      0,
    );
    const scale = radius * (1 + (ASTEROID_LOOK.bumps * bump) / ASTEROID_LOOK.waves);
    vertex.multiplyScalar(scale).multiply(squash);
    position.setXYZ(index, vertex.x, vertex.y, vertex.z);
  }
  geometry.computeVertexNormals();
  const controls = createSurface(getRockParameters(ASTEROID_LOOK, true));
  const rock = new Mesh(geometry, controls.surface);
  rock.rotation.set(random() * Math.PI, random() * Math.PI, random() * Math.PI);
  const asteroid = new Group();
  asteroid.add(rock);
  return { object: asteroid, ...controls };
}

/** Источник сигнала: тёмное ядро с холодным свечением, ореол и наклонные кольца волн вокруг. */
function buildSignal(radius: number, quality: ThreeQuality): SmallBody {
  const { segments } = quality;
  const controls = createSurface({
    color: SIGNAL_LOOK.core,
    emissive: SIGNAL_LOOK.color,
    emissiveIntensity: 0.35,
    roughness: 0.4,
    metalness: 0.2,
  });
  const coreRadius = radius * SIGNAL_LOOK.coreRatio;
  const width = Math.max(8, segments / 2);
  const signal = new Group();
  signal.add(
    new Mesh(new SphereGeometry(coreRadius, width, width / 2), controls.surface),
    new Mesh(
      new SphereGeometry(coreRadius * HALO_SCALE, width, width / 2),
      createGlowMaterial(SIGNAL_LOOK.color, ATMOSPHERE_OPACITY),
    ),
  );
  for (const ring of SIGNAL_LOOK.rings) {
    const wave = new Mesh(
      new TorusGeometry(radius * ring.radius, SIGNAL_LOOK.tube, 3, segments),
      new MeshBasicMaterial({
        color: SIGNAL_LOOK.color,
        transparent: true,
        opacity: ring.opacity,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
    );
    wave.rotation.set(ring.tilt.x, ring.tilt.y, 0);
    signal.add(wave);
  }
  return { object: signal, ...controls };
}

/** Тело вида `shape` радиуса `radius` (мир) с детализацией пресета и формой от зерна. */
export function buildSmallBody(
  shape: NodeShape,
  radius: number,
  quality: ThreeQuality,
  seed = 0,
): SmallBody {
  if (shape === NodeShape.MOON) {
    return buildMoon(radius, quality, seed);
  }
  if (shape === NodeShape.ASTEROID) {
    return buildAsteroid(radius, quality, seed);
  }
  return buildSignal(radius, quality);
}
