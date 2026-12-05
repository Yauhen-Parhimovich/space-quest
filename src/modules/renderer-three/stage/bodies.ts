import {
  AdditiveBlending,
  BackSide,
  Box3,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  LineBasicMaterial,
  LineLoop,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  RingGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from 'three';
import type { Object3D, Texture } from 'three';

import type { SceneBody, SceneNode, SceneStationLights } from '@modules/renderer';

import { buildOrbitPoints, getOrbitRadius } from '../core';
import {
  ATMOSPHERE_GLOW,
  ATMOSPHERE_OPACITY,
  BAY_LIGHT_RADIUS,
  BAY_LIGHT_START_ANGLE,
  BEACON_MAST_HEIGHT,
  BEACON_RADIUS,
  BODY_RADIUS,
  CLOUD_OPACITY,
  CLOUD_SCALE,
  LAYER_SEGMENT_RATIO,
  LIGHT_HALO_SCALE,
  MAP_SPIN_STEP,
  ORBIT_OPACITY,
  RING_RADIUS,
  RING_TILT,
  STATION_HUB_RATIO,
  STATION_MODEL_SPAN,
  STATION_MODULE,
  STATION_PANEL,
  STATION_RING_TUBE,
  STATION_SPINE,
  STATION_SPOKE_RADIUS,
  STATION_SPOKES,
  STATION_TILT,
  SurfacePattern,
} from '../model';
import { createAtmosphereMaterial } from './atmosphere.ts';
import { collectMeshes, fitModel } from './models.ts';
import { createSurfaceMaterial } from './surfaces.ts';
import type { ThreeQuality } from '../model';

/**
 * Центральные тела сцен сектора и станции — из примитивов и цветов `SceneBody`; планета с картой
 * поверхности — на загруженной текстуре. Каждый вызов создаёт свои геометрии и материалы: тело
 * принадлежит сцене и освобождается вместе с ней (текстура — нет: ею владеет загрузчик ассетов).
 */

/** Ореол поверх фона: рисуется изнутри сферы и складывается с цветом под ним. */
export function createGlowMaterial(color: string, opacity: number): MeshBasicMaterial {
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
 * Сфера слоя над поверхностью (атмосфера, облака): доля сегментов поверхности
 * (`LAYER_SEGMENT_RATIO`), не меньше шести по долготе.
 */
function createLayerGeometry(radius: number, segments: number): SphereGeometry {
  const width = Math.max(6, Math.round(segments * LAYER_SEGMENT_RATIO));
  return new SphereGeometry(radius, width, Math.max(3, Math.round(width / 2)));
}

/**
 * Планета: сфера основного тона с картой поверхности `map` в цветах палитры (повёрнута по зерну)
 * или узором `body.surface` (без обоих — ровная), тень подсвечена собственным свечением (тёмная
 * сторона не уходит в чёрное), край диска светится цветом блика; по желанию — облака и наклонные
 * кольца; снаружи — ореол атмосферы.
 */
export function buildPlanet(body: SceneBody, quality: ThreeQuality, map?: Texture): Group {
  const { segments } = quality;
  const parameters = {
    color: body.base,
    emissive: body.shadow,
    emissiveIntensity: 0.4,
    roughness: 0.9,
    metalness: 0,
  };
  // Без узора и карты ветка шейдера — ровный основной тон, но свечение края остаётся.
  const surface = createSurfaceMaterial(
    body.surface ?? SurfacePattern.PLAIN,
    body,
    quality,
    parameters,
    {
      map,
      rim: true,
    },
  );
  const sphere = new Mesh(new SphereGeometry(BODY_RADIUS, segments, segments / 2), surface);
  if (map !== undefined) {
    sphere.rotation.y = (body.seed ?? 0) * MAP_SPIN_STEP;
  }
  const planet = new Group();
  planet.add(
    sphere,
    new Mesh(
      createLayerGeometry(BODY_RADIUS * ATMOSPHERE_GLOW.scale, segments),
      createAtmosphereMaterial(body.light),
    ),
  );
  if (body.clouds === true) {
    const clouds = createSurfaceMaterial(SurfacePattern.CLOUDS, body, quality, {
      color: body.light,
      transparent: true,
      opacity: CLOUD_OPACITY,
      depthWrite: false,
      roughness: 1,
      metalness: 0,
    });
    planet.add(new Mesh(createLayerGeometry(BODY_RADIUS * CLOUD_SCALE, segments), clouds));
  }
  if (body.rings === true) {
    const range = {
      inner: BODY_RADIUS * RING_RADIUS.inner,
      outer: BODY_RADIUS * RING_RADIUS.outer,
    };
    const material = createSurfaceMaterial(
      SurfacePattern.RINGS,
      body,
      quality,
      { color: body.light, transparent: true, depthWrite: false, side: DoubleSide, roughness: 0.8 },
      { range },
    );
    const rings = new Mesh(new RingGeometry(range.inner, range.outer, segments * 2, 1), material);
    rings.rotation.set(RING_TILT.x, RING_TILT.y, 0);
    planet.add(rings);
  }
  return planet;
}

/**
 * Где стоят огни станции (до наклона): точка отсека по номеру и числу отсеков и высота основания
 * мачты маяка над центром.
 */
type StationLightsLayout = {
  getBayPoint: (index: number, count: number) => Vector3;
  beaconBase: number;
};

/** Огни процедурной станции: отсеки на кольце равномерно от угла первого, маяк — над кольцом. */
const ringLightsLayout: StationLightsLayout = {
  getBayPoint: (index, count) => {
    const angle = BAY_LIGHT_START_ANGLE + (2 * Math.PI * index) / count;
    return new Vector3(Math.cos(angle) * BODY_RADIUS, Math.sin(angle) * BODY_RADIUS, 0);
  },
  beaconBase: BODY_RADIUS,
};

/**
 * Огни станции в плоскости станции (до наклона): отсеки — светящиеся шары с ореолом в точках
 * раскладки, маяк — мачта вверх от основания (после наклона она смотрит вверх по экрану) с огнём
 * и ореолом на конце.
 */
function buildStationLights(
  lights: SceneStationLights,
  segments: number,
  layout: StationLightsLayout,
): Object3D[] {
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
    const bay = createLamp(color, BAY_LIGHT_RADIUS);
    bay.position.copy(layout.getBayPoint(index, lights.bays.length));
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
  mast.position.y = layout.beaconBase + BEACON_MAST_HEIGHT / 2;
  const lamp = createLamp(lights.beacon, BEACON_RADIUS);
  lamp.position.y = layout.beaconBase + BEACON_MAST_HEIGHT;
  parts.push(mast, lamp);
  return parts;
}

/**
 * Детали станции в плоскости кольца (до наклона): ось через ступицу перпендикулярно кольцу,
 * солнечные панели на её концах и модуль на кольце у каждой спицы (вдоль кольца).
 */
function buildStationDetails(metal: MeshStandardMaterial): Mesh[] {
  const spineLength = BODY_RADIUS * STATION_SPINE.length;
  const spine = new Mesh(
    new CylinderGeometry(STATION_SPINE.radius, STATION_SPINE.radius, spineLength, 8),
    metal,
  );
  spine.rotation.x = Math.PI / 2;
  const panelGeometry = new BoxGeometry(
    STATION_PANEL.width,
    STATION_PANEL.height,
    STATION_PANEL.depth,
  );
  const panelMaterial = new MeshStandardMaterial({
    color: STATION_PANEL.color,
    emissive: STATION_PANEL.color,
    emissiveIntensity: 0.25,
    roughness: 0.3,
    metalness: 0.5,
  });
  const panels = [-1, 1].map((side) => {
    const panel = new Mesh(panelGeometry, panelMaterial);
    panel.position.z = (side * spineLength) / 2;
    return panel;
  });
  const moduleGeometry = new BoxGeometry(
    STATION_MODULE.length,
    STATION_MODULE.size,
    STATION_MODULE.size,
  );
  const modules = Array.from({ length: STATION_SPOKES }, (_, index) => {
    const angle = (2 * Math.PI * index) / STATION_SPOKES;
    const pod = new Mesh(moduleGeometry, metal);
    pod.position.set(-Math.sin(angle) * BODY_RADIUS, Math.cos(angle) * BODY_RADIUS, 0);
    pod.rotation.z = angle;
    return pod;
  });
  return [spine, ...panels, ...modules];
}

/**
 * Станция: металлическое кольцо со спицами к светящейся ступице, ось с солнечными панелями и
 * модули на кольце (кроме слабого пресета); наклонена — кольцо видно эллипсом. Детализация кольца и ступицы следует
 * сегментам пресета качества; огни отсеков и маяк наклоняются вместе с кольцом.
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
  if (quality.stationDetails) {
    station.add(...buildStationDetails(metal));
  }
  addStationLights(station, lights, segments, ringLightsLayout);
  station.rotation.set(STATION_TILT.x, 0, STATION_TILT.z);
  return station;
}

function addStationLights(
  station: Group,
  lights: SceneStationLights | undefined,
  segments: number,
  layout: StationLightsLayout,
): void {
  const lamps = lights === undefined ? [] : buildStationLights(lights, segments, layout);
  // Пустой `add()` Three.js считает ошибкой и пишет предупреждение в консоль.
  if (lamps.length > 0) {
    station.add(...lamps);
  }
}

/**
 * Свой материал станции на модели вместо материала glTF: цвет модели в оттенке `body.light`,
 * подсветка тенью палитры — станция в цветах сцены, как процедурная. Материалы glTF не трогаем:
 * ими владеет загрузчик.
 */
function createModelMaterial(source: unknown, body: SceneBody): MeshStandardMaterial {
  const base = source instanceof MeshStandardMaterial ? source : new MeshStandardMaterial();
  return new MeshStandardMaterial({
    color: new Color(base.color).multiply(new Color(body.light)),
    emissive: body.shadow,
    emissiveIntensity: 0.4,
    roughness: base.roughness,
    metalness: base.metalness,
  });
}

/**
 * Станция на модели glTF (`SpaceModel.STATION`) вместо кольца из примитивов: модель вписана в
 * диаметр кольца (`STATION_MODEL_SPAN`) и наклонена, как кольцо; материалы — свои, в цветах
 * сцены. Огни отсеков — вдоль оси x (ферма МКС, её наибольший размер), маяк — над верхом модели. Геометрии
 * модели общие с загрузчиком — освобождает их он.
 */
export function buildStationModel(
  model: Object3D,
  body: SceneBody,
  quality: ThreeQuality,
  lights?: SceneStationLights,
): Group {
  const hull = model.clone();
  const materials = new Map<unknown, MeshStandardMaterial>();
  for (const mesh of collectMeshes(hull)) {
    const source: unknown = mesh.material;
    const material = materials.get(source) ?? createModelMaterial(source, body);
    materials.set(source, material);
    mesh.material = material;
  }
  const span = 2 * BODY_RADIUS * STATION_MODEL_SPAN;
  const fitted = fitModel(hull, span);
  const box = new Box3().setFromObject(fitted);
  const station = new Group();
  station.add(fitted);
  addStationLights(station, lights, quality.segments, {
    getBayPoint: (index, count) => new Vector3(((index + 0.5) / count - 0.5) * span, 0, 0),
    beaconBase: box.max.y,
  });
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
      // Three.js типизирует geometry шире (any): сужаем через instanceof. У индексированной
      // геометрии треугольник — три индекса, у неиндексированной (выдавливание) — три вершины.
      const geometry: unknown = child.geometry;
      if (geometry instanceof BufferGeometry) {
        const position: unknown = geometry.getAttribute('position');
        const vertices = position instanceof BufferAttribute ? position.count : 0;
        total += (geometry.index?.count ?? vertices) / 3;
      }
    }
  });
  return total;
}
