import {
  AdditiveBlending,
  BackSide,
  BufferGeometry,
  CylinderGeometry,
  Group,
  LineBasicMaterial,
  LineLoop,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from 'three';
import type { Object3D } from 'three';

import type { SceneBody, SceneNode, SceneStationLights } from '@modules/renderer';

import { buildOrbitPoints, getOrbitRadius } from '../core';
import {
  ATMOSPHERE_OPACITY,
  ATMOSPHERE_SCALE,
  BAY_LIGHT_RADIUS,
  BAY_LIGHT_START_ANGLE,
  BEACON_MAST_HEIGHT,
  BEACON_RADIUS,
  BODY_RADIUS,
  LIGHT_HALO_SCALE,
  ORBIT_OPACITY,
  STATION_HUB_RATIO,
  STATION_RING_TUBE,
  STATION_SPOKE_RADIUS,
  STATION_SPOKES,
  STATION_TILT,
} from '../model';
import type { ThreeQuality } from '../model';

/**
 * Центральные тела сцен сектора и станции — процедурно, из примитивов и цветов `SceneBody`, без
 * текстур (арт-дирекшна и 3D-ассетов пока нет). Каждый вызов создаёт свои геометрии и материалы:
 * тело принадлежит сцене и освобождается вместе с ней.
 */

/** Ореол поверх фона: рисуется изнутри сферы и складывается с цветом под ним. */
function createGlowMaterial(color: string, opacity: number): MeshBasicMaterial {
  return new MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: AdditiveBlending,
    side: BackSide,
    depthWrite: false,
  });
}

/**
 * Планета: матовая сфера основного тона, тень подсвечена собственным свечением (тёмная сторона
 * не уходит в чёрное), вокруг — атмосфера цвета блика.
 */
export function buildPlanet(body: SceneBody, quality: ThreeQuality): Group {
  const { segments } = quality;
  const surface = new MeshStandardMaterial({
    color: body.base,
    emissive: body.shadow,
    emissiveIntensity: 0.6,
    roughness: 0.9,
    metalness: 0,
  });
  const atmosphere = new Mesh(
    new SphereGeometry(BODY_RADIUS * ATMOSPHERE_SCALE, segments, segments / 2),
    createGlowMaterial(body.light, ATMOSPHERE_OPACITY),
  );
  const planet = new Group();
  planet.add(
    new Mesh(new SphereGeometry(BODY_RADIUS, segments, segments / 2), surface),
    atmosphere,
  );
  return planet;
}

/**
 * Огни станции в плоскости кольца (до наклона): отсеки — светящиеся шары с ореолом на кольце
 * равномерно от угла первого отсека, маяк — мачта наружу от верхней точки кольца (после наклона
 * она смотрит вверх по экрану) с огнём и ореолом на конце.
 */
function buildStationLights(lights: SceneStationLights, segments: number): Object3D[] {
  const width = Math.max(6, segments / 4);
  const height = Math.max(3, segments / 8);

  function createLamp(color: string, radius: number): Mesh {
    const lamp = new Mesh(
      new SphereGeometry(radius, width, height),
      new MeshBasicMaterial({ color }),
    );
    lamp.add(
      new Mesh(
        new SphereGeometry(radius * LIGHT_HALO_SCALE, width, height),
        createGlowMaterial(color, ATMOSPHERE_OPACITY),
      ),
    );
    return lamp;
  }

  const parts: Object3D[] = lights.bays.map((color, index) => {
    const angle = BAY_LIGHT_START_ANGLE + (2 * Math.PI * index) / lights.bays.length;
    const bay = createLamp(color, BAY_LIGHT_RADIUS);
    bay.position.set(Math.cos(angle) * BODY_RADIUS, Math.sin(angle) * BODY_RADIUS, 0);
    return bay;
  });
  if (lights.beacon === undefined) {
    return parts;
  }
  // Цилиндр стоит вдоль y — это и есть направление наружу от верхней точки кольца.
  const mast = new Mesh(
    new CylinderGeometry(STATION_SPOKE_RADIUS, STATION_SPOKE_RADIUS, BEACON_MAST_HEIGHT, 6),
    new MeshBasicMaterial({ color: lights.beacon }),
  );
  mast.position.y = BODY_RADIUS + BEACON_MAST_HEIGHT / 2;
  const lamp = createLamp(lights.beacon, BEACON_RADIUS);
  lamp.position.y = BODY_RADIUS + BEACON_MAST_HEIGHT;
  parts.push(mast, lamp);
  return parts;
}

/**
 * Станция: металлическое кольцо со спицами к светящейся ступице, наклонена — кольцо видно
 * эллипсом. Детализация кольца и ступицы следует сегментам пресета качества; огни отсеков и
 * маяк наклоняются вместе с кольцом.
 */
export function buildStation(
  body: SceneBody,
  quality: ThreeQuality,
  lights?: SceneStationLights,
): Group {
  const { segments } = quality;
  const metal = new MeshStandardMaterial({
    color: body.base,
    emissive: body.shadow,
    emissiveIntensity: 0.4,
    roughness: 0.35,
    metalness: 0.7,
  });
  const core = new MeshStandardMaterial({
    color: body.light,
    emissive: body.light,
    emissiveIntensity: 0.7,
  });
  const hubRadius = BODY_RADIUS * STATION_HUB_RATIO;
  const ring = new Mesh(
    new TorusGeometry(BODY_RADIUS, STATION_RING_TUBE, Math.max(6, segments / 4), segments * 2),
    metal,
  );
  const hub = new Mesh(new SphereGeometry(hubRadius, segments / 2, segments / 4), core);

  // Спица — цилиндр вдоль оси y от ступицы до кольца; поворачиваем её вокруг оси z.
  const spokeLength = BODY_RADIUS - hubRadius;
  const spokeGeometry = new CylinderGeometry(
    STATION_SPOKE_RADIUS,
    STATION_SPOKE_RADIUS,
    spokeLength,
    6,
  );
  const spokes = Array.from({ length: STATION_SPOKES }, (_, index) => {
    const angle = (2 * Math.PI * index) / STATION_SPOKES;
    const spoke = new Mesh(spokeGeometry, metal);
    const distance = hubRadius + spokeLength / 2;
    spoke.position.set(-Math.sin(angle) * distance, Math.cos(angle) * distance, 0);
    spoke.rotation.z = angle;
    return spoke;
  });

  const station = new Group();
  station.add(ring, hub, ...spokes);
  if (lights !== undefined) {
    station.add(...buildStationLights(lights, segments));
  }
  station.rotation.set(STATION_TILT.x, 0, STATION_TILT.z);
  return station;
}

/** Орбита объектов сектора — тонкое кольцо через них; без объектов орбиты нет. */
export function buildOrbit(nodes: readonly SceneNode[], color: string): LineLoop | undefined {
  if (nodes.length === 0) {
    return undefined;
  }
  const points = buildOrbitPoints(getOrbitRadius(nodes)).map(
    (point) => new Vector3(point.x, point.y, point.z),
  );
  const material = new LineBasicMaterial({ color, transparent: true, opacity: ORBIT_OPACITY });
  return new LineLoop(new BufferGeometry().setFromPoints(points), material);
}

/** Число треугольников в мешах объекта — для проверки бюджета полигонов. */
export function countTriangles(object: Object3D): number {
  let total = 0;
  object.traverse((child) => {
    if (child instanceof Mesh) {
      // Three.js типизирует geometry шире (any): сужаем через instanceof. Все примитивы тел
      // индексированные: треугольник — три индекса.
      const geometry: unknown = child.geometry;
      if (geometry instanceof BufferGeometry && geometry.index !== null) {
        total += geometry.index.count / 3;
      }
    }
  });
  return total;
}
