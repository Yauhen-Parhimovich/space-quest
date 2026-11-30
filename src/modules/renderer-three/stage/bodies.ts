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

import type { SceneBody, SceneNode } from '@modules/renderer';

import { buildOrbitPoints, getOrbitRadius } from '../core';
import {
  ATMOSPHERE_OPACITY,
  ATMOSPHERE_SCALE,
  BODY_RADIUS,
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
 * Станция: металлическое кольцо со спицами к светящейся ступице, наклонена — кольцо видно
 * эллипсом. Детализация кольца и ступицы следует сегментам пресета качества.
 */
export function buildStation(body: SceneBody, quality: ThreeQuality): Group {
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
