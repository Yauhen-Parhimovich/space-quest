import {
  AdditiveBlending,
  AmbientLight,
  BackSide,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  NoToneMapping,
  OctahedronGeometry,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';
import type { Material, Object3D } from 'three';

import { NodeShape, SceneKind, SceneNodeKind } from '@modules/renderer';
import type { SceneDescriptor, SceneNode, SceneShip } from '@modules/renderer';

import { MoonMap, SPACE_ASSETS, SpaceModel } from '../assets';
import {
  checkSlowFrames,
  getCameraPose,
  getFlightArc,
  interpolatePose,
  toProjectedPercent,
  toWorldPoint,
} from '../core';
import {
  AMBIENT_INTENSITY,
  BLOOM,
  CAMERA_FOV,
  CONTEXT_RESTORE_TIMEOUT_MS,
  GLOW,
  HALO_OPACITY,
  HALO_SCALE,
  KEY_LIGHT,
  NODE_RADIUS,
  RESOURCE_CACHE_LIMIT,
  RIM_LIGHT,
  ROUTE_SEGMENT_POINTS,
  TARGET_EMISSIVE_INTENSITY,
  TRAIL_OPACITY,
  TRAIL_POINTS,
  TRAIL_STEP,
} from '../model';
import { assetFetchers } from './assetFetchers.ts';
import { createAssetLoader } from './assetLoader.ts';
import { buildBackdrop } from './backdrop.ts';
import { buildOrbit, buildPlanet, buildStation, buildStationModel } from './bodies.ts';
import { watchContextLoss } from './contextGuard.ts';
import { collectResources, disposeObject } from './dispose.ts';
import { createFrameRenderer } from './postprocessing.ts';
import { createResourceCache } from './resourceCache.ts';
import { buildShip, buildShipModel } from './ship.ts';
import { buildSmallBody } from './smallBodies.ts';
import type {
  CameraPose,
  ProjectedNode,
  ThreeLight,
  ThreeStage,
  ThreeStageOptions,
} from '../model';
import type { SmallBody } from './smallBodies.ts';

type Flight = {
  from: CameraPose;
  to: CameraPose;
  arc: number;
  start: number;
  duration: number;
  finish: (arrived: boolean) => void;
};

type NodeMesh = {
  node: SceneNode;
  mesh: Object3D;
  /** Подсветка объекта как цели камеры или снятие её. */
  highlight: (target: boolean) => void;
};

type MaterialKey = 'node' | 'target' | 'halo';

function createLight({ position, color, intensity }: ThreeLight): DirectionalLight {
  const light = new DirectionalLight(color, intensity);
  light.position.set(position.x, position.y, position.z);
  return light;
}

/**
 * Императивная Three.js-сцена для `ThreeRenderHost`. Рисует только по необходимости (смена
 * сцены, размера, перелёт), а не каждый кадр. Геометрии и материалы объектов берутся из
 * ограниченного кэша и переживают смену сцены; маршрут и звёзды принадлежат сцене. Потерянный
 * контекст ждёт восстановления, `onContextLost` — только если он не вернулся. Бросает исключение,
 * если WebGL недоступен, — компонент превращает его в `error`.
 */
export function createThreeStage(options: ThreeStageOptions): ThreeStage {
  const { canvas, quality, palette, onFrame, onContextLost, onSlowFrames } = options;
  const renderer = new WebGLRenderer({ canvas, antialias: quality.antialias });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality.maxPixelRatio));
  renderer.setClearColor(palette.background);
  // Тонмаппинг — вместе с bloom: свет выше единицы мягко сжимается, цвета палитры почти не
  // смещаются (нейтральная кривая). Без bloom цвета идут как есть.
  renderer.toneMapping = quality.bloom ? NeutralToneMapping : NoToneMapping;
  renderer.toneMappingExposure = BLOOM.exposure;

  const scene = new Scene();
  const camera = new PerspectiveCamera(CAMERA_FOV, 1, 0.1, 200);
  scene.add(
    new AmbientLight(0xffffff, AMBIENT_INTENSITY),
    createLight(KEY_LIGHT),
    createLight(RIM_LIGHT),
  );

  const backdrop = buildBackdrop(quality, renderer.getPixelRatio());
  scene.add(backdrop);
  const frames = createFrameRenderer(renderer, scene, camera, quality);

  const content = new Group();
  scene.add(content);

  const geometries = createResourceCache<BufferGeometry>(RESOURCE_CACHE_LIMIT);
  const materials = createResourceCache<Material>(RESOURCE_CACHE_LIMIT);
  /**
   * Текстуры и модели реестра грузятся лениво; пока их нет (или загрузка упала), объекты сцены —
   * процедурные. Живут до `dispose` сцены. Планеты берут из них карты поверхностей.
   */
  const assets = createAssetLoader({
    registry: SPACE_ASSETS,
    baseUrl: import.meta.env.BASE_URL,
    tier: quality.assetTier,
    fetchers: assetFetchers,
  });
  /**
   * Геометрии и материалы загруженных моделей: объекты сцены берут их взаймы (клоны моделей),
   * освобождает их загрузчик в `dispose`, а не смена сцены.
   */
  const modelResources = new Set<BufferGeometry | Material>();
  /** Ключи ресурсов текущей сцены: их кэш не вытесняет. */
  let activeKeys = new Set<string>();
  /** Объекты, которые сцена создала сама (маршрут) и освобождает при смене. */
  let owned: Object3D[] = [];

  let descriptor: SceneDescriptor = { kind: SceneKind.GALAXY, nodes: [] };
  let nodeMeshes: NodeMesh[] = [];
  let targetId: string | undefined;
  let aspect = 1;
  let pose = getCameraPose(descriptor, undefined, aspect);
  let flight: Flight | undefined;
  let dirty = true;
  /** Время кадров текущего перелёта (между соседними отрисовками) и момент прошлой отрисовки. */
  /** Корабль свободного полёта: создаётся при первом `setShip`, живёт до `dispose`. */
  let shipMesh: Group | undefined;
  let shipMaterial: MeshStandardMaterial | undefined;
  /** След двигателя: линия по последним точкам пути корабля (мир), создаётся по запросу. */
  let trailLine: Line | undefined;
  let trailPoints: Vector3[] = [];
  let frameSamples: number[] = [];
  let lastFrameAt: number | undefined;

  /** Усиление свечения (маршрут, выделение) — только когда есть bloom, иначе цвет как есть. */
  function glow(factor: number): number {
    return quality.bloom ? factor : 1;
  }

  function getGeometry(octahedron: boolean, radius: number): BufferGeometry {
    const key = octahedron ? `octahedron:${radius}` : `sphere:${radius}:${quality.segments}`;
    activeKeys.add(key);
    return geometries.acquire(key, () =>
      octahedron
        ? new OctahedronGeometry(radius)
        : new SphereGeometry(radius, quality.segments, quality.segments / 2),
    );
  }

  /** Обычный и выделенный объект — два общих материала; выделение меняет материал меша. */
  function getMaterial(key: MaterialKey): Material {
    activeKeys.add(key);
    return materials.acquire(key, () => {
      if (key === 'halo') {
        // Ореол светится поверх фона: рисуется изнутри сферы и складывается с цветом под ним.
        return new MeshBasicMaterial({
          color: palette.route,
          transparent: true,
          opacity: HALO_OPACITY,
          blending: AdditiveBlending,
          side: BackSide,
          depthWrite: false,
        });
      }
      const material = new MeshStandardMaterial({
        color: palette.node,
        roughness: 0.6,
        metalness: 0.1,
      });
      if (key === 'target') {
        material.emissive.set(palette.target);
        material.emissiveIntensity = TARGET_EMISSIVE_INTENSITY * glow(GLOW.target);
      }
      return material;
    });
  }

  /**
   * Карта луны грузится лениво (одна на все луны): до неё луна ровного тона, по прибытии карта
   * ложится в её поверхность — если сцена за это время не сменилась. Не загрузилась — ровный тон.
   */
  async function applyMoonTexture(next: SceneDescriptor, body: SmallBody): Promise<void> {
    const texture = await assets.loadTexture(MoonMap.MIMAS);
    if (texture === undefined || descriptor !== next || !owned.includes(body.object)) {
      return;
    }
    body.setMap(texture);
    dirty = true;
  }

  /** Объект особого вида (`node.shape`) — свои геометрии и материалы, принадлежит сцене. */
  function createShapedMesh(next: SceneDescriptor, node: SceneNode, shape: NodeShape): NodeMesh {
    const body = buildSmallBody(shape, NODE_RADIUS[node.kind], quality, node.seed);
    if (shape === NodeShape.MOON) {
      void applyMoonTexture(next, body);
    }
    owned.push(body.object);
    return {
      node,
      mesh: body.object,
      highlight: (target) => body.highlight(target, palette.target, glow(GLOW.target)),
    };
  }

  function createNodeMesh(next: SceneDescriptor, node: SceneNode): NodeMesh {
    const point = toWorldPoint(node.position);
    if (node.shape !== undefined) {
      const shaped = createShapedMesh(next, node, node.shape);
      shaped.mesh.position.set(point.x, point.y, point.z);
      return shaped;
    }
    const geometry = getGeometry(node.kind === SceneNodeKind.STATION, NODE_RADIUS[node.kind]);
    const mesh = new Mesh(geometry, getMaterial('node'));
    mesh.position.set(point.x, point.y, point.z);
    if (node.kind === SceneNodeKind.SECTOR) {
      const radius = NODE_RADIUS[node.kind] * HALO_SCALE;
      mesh.add(new Mesh(getGeometry(false, radius), getMaterial('halo')));
    }
    return {
      node,
      mesh,
      highlight: (target) => {
        mesh.material = getMaterial(target ? 'target' : 'node');
      },
    };
  }

  /** Модель реестра (только пресеты с моделями); её ресурсы — общие, сцена их не освобождает. */
  async function loadModel(id: SpaceModel): Promise<Object3D | undefined> {
    if (!quality.models) {
      return undefined;
    }
    const model = await assets.loadModel(id);
    if (model !== undefined) {
      for (const resource of collectResources(model)) {
        modelResources.add(resource);
      }
    }
    return model;
  }

  /** Подменяет объект сцены другим (модель вместо заглушки) и освобождает заглушку. */
  function replaceOwned(previous: Object3D, next: Object3D): void {
    content.remove(previous);
    disposeObject(previous, modelResources);
    content.add(next);
    owned = owned.map((object) => (object === previous ? next : object));
    dirty = true;
  }

  /**
   * Модель станции грузится лениво: до неё на сцене процедурная станция, по прибытии она
   * заменяется станцией на модели — если сцена за это время не сменилась. Не загрузилась —
   * остаётся процедурная.
   */
  async function applyStationModel(next: SceneDescriptor, station: Group): Promise<void> {
    const model = await loadModel(SpaceModel.STATION);
    if (model === undefined || descriptor !== next || !owned.includes(station)) {
      return;
    }
    replaceOwned(
      station,
      buildStationModel(model, next.body ?? palette.body, quality, next.lights),
    );
  }

  /**
   * Карта поверхности планеты грузится лениво: до неё на сцене процедурная планета, по прибытии
   * она заменяется планетой с картой — если сцена за это время не сменилась. Не загрузилась —
   * остаётся процедурная.
   */
  async function applyPlanetMap(next: SceneDescriptor, planet: Group, map: string): Promise<void> {
    const texture = await assets.loadTexture(map);
    if (texture === undefined || descriptor !== next || !owned.includes(planet)) {
      return;
    }
    replaceOwned(planet, buildPlanet(next.body ?? palette.body, quality, texture));
  }

  /** Центральное тело сектора или станции и орбита объектов; принадлежат сцене. */
  function createBody(next: SceneDescriptor): Object3D[] {
    const body = next.body ?? palette.body;
    let center: Group;
    if (next.kind === SceneKind.STATION) {
      center = buildStation(body, quality, next.lights);
      void applyStationModel(next, center);
    } else {
      center = buildPlanet(body, quality);
      if (body.map !== undefined) {
        void applyPlanetMap(next, center, body.map);
      }
    }
    const parts: Object3D[] = [center];
    const orbit = buildOrbit(next.nodes, palette.route);
    if (orbit !== undefined) {
      parts.push(orbit);
    }
    owned.push(...parts);
    return parts;
  }

  /** Маршрут галактики: плавная кривая через системы в порядке контента. */
  function createRoute(nodes: readonly SceneNode[]): Line {
    const curve = new CatmullRomCurve3(
      nodes.map((node) => {
        const point = toWorldPoint(node.position);
        return new Vector3(point.x, point.y, point.z);
      }),
    );
    const points = curve.getPoints(ROUTE_SEGMENT_POINTS * (nodes.length - 1));
    const material = new LineBasicMaterial({
      color: new Color(palette.route).multiplyScalar(glow(GLOW.route)),
      transparent: true,
      opacity: 0.6,
    });
    const route = new Line(new BufferGeometry().setFromPoints(points), material);
    owned.push(route);
    return route;
  }

  function highlightTarget(): void {
    for (const { node, highlight } of nodeMeshes) {
      highlight(node.id === targetId);
    }
  }

  /** Убирает объекты сцены; кэшированные геометрии и материалы остаются для следующей. */
  function clearContent(): void {
    for (const object of owned) {
      disposeObject(object, modelResources);
    }
    owned = [];
    content.clear();
    nodeMeshes = [];
    activeKeys = new Set();
  }

  function setScene(next: SceneDescriptor): void {
    clearContent();
    descriptor = next;
    nodeMeshes = next.nodes.map((node) => createNodeMesh(next, node));
    // Пустой `add()` Three.js считает ошибкой и пишет предупреждение в консоль.
    if (nodeMeshes.length > 0) {
      content.add(...nodeMeshes.map((item) => item.mesh));
    }
    if (next.kind === SceneKind.GALAXY) {
      if (next.nodes.length > 1) {
        content.add(createRoute(next.nodes));
      }
    } else {
      content.add(...createBody(next));
    }
    // Оба материала объектов нужны при смене цели, поэтому держим их активными.
    getMaterial('target');
    highlightTarget();
    geometries.trim(activeKeys);
    materials.trim(activeKeys);
    dirty = true;
  }

  /**
   * Корабль остриём вдоль +y мира (вверх по экрану); курс поворачивает его по часовой стрелке.
   * Сначала из примитивов; модель грузится лениво и по прибытии заменяет их внутри той же группы
   * (положение, курс и видимость сохраняются). Не загрузилась — корабль остаётся из примитивов.
   */
  function createShipMesh(material: MeshStandardMaterial): Group {
    const ship = new Group();
    ship.add(...buildShip(material, quality).children);
    scene.add(ship);
    void applyShipModel(ship, material);
    return ship;
  }

  async function applyShipModel(ship: Group, material: MeshStandardMaterial): Promise<void> {
    const model = await loadModel(SpaceModel.SHIP);
    if (model === undefined || shipMesh !== ship) {
      return;
    }
    const parts = [...ship.children];
    ship.clear();
    // Материал корпуса общий с моделью — его освобождает `dispose` сцены.
    const shared = new Set<BufferGeometry | Material>([...modelResources, material]);
    for (const part of parts) {
      disposeObject(part, shared);
    }
    ship.add(...buildShipModel(model, material).children);
    dirty = true;
  }

  function createTrailLine(): Line {
    const line = new Line(
      new BufferGeometry(),
      new LineBasicMaterial({
        color: palette.route,
        transparent: true,
        opacity: TRAIL_OPACITY,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
    );
    scene.add(line);
    return line;
  }

  /** Добавляет точку пути, если корабль сдвинулся на шаг следа; старые точки отбрасываются. */
  function updateTrail(point: Vector3, enabled: boolean): void {
    if (!enabled) {
      trailPoints = [];
      if (trailLine !== undefined) {
        trailLine.visible = false;
      }
      return;
    }
    const last = trailPoints.at(-1);
    if (last !== undefined && last.distanceTo(point) < TRAIL_STEP) {
      return;
    }
    trailPoints = [...trailPoints, point].slice(-TRAIL_POINTS);
    trailLine ??= createTrailLine();
    trailLine.geometry.dispose();
    trailLine.geometry = new BufferGeometry().setFromPoints(trailPoints);
    trailLine.visible = trailPoints.length > 1;
  }

  function setShip(ship: SceneShip | undefined): void {
    if (ship === undefined) {
      if (shipMesh !== undefined) {
        shipMesh.visible = false;
        dirty = true;
      }
      updateTrail(new Vector3(), false);
      return;
    }
    shipMaterial ??= new MeshStandardMaterial({
      emissive: palette.route,
      emissiveIntensity: 0.25,
      roughness: 0.5,
      metalness: 0.4,
    });
    shipMaterial.color.set(ship.hull ?? palette.star);
    shipMesh ??= createShipMesh(shipMaterial);
    const point = toWorldPoint(ship.position);
    shipMesh.position.set(point.x, point.y, point.z);
    shipMesh.rotation.z = -ship.heading;
    shipMesh.visible = true;
    updateTrail(new Vector3(point.x, point.y, point.z), ship.trail === true);
    dirty = true;
  }

  function focus(id: string | undefined, durationMs: number): Promise<boolean> {
    targetId = id;
    highlightTarget();
    flight?.finish(false);
    flight = undefined;
    resetFrameSamples();
    const to = getCameraPose(descriptor, id, aspect);
    dirty = true;
    if (durationMs <= 0) {
      pose = to;
      return Promise.resolve(true);
    }
    const arc = getFlightArc(pose, to);
    return new Promise((resolve) => {
      flight = {
        from: pose,
        to,
        arc,
        start: performance.now(),
        duration: durationMs,
        finish: resolve,
      };
    });
  }

  /** Пропуск перелёта: камера сразу в конечной точке, перелёт считается завершённым. */
  function skipFlight(): boolean {
    if (flight === undefined) {
      return false;
    }
    const { to, finish } = flight;
    flight = undefined;
    pose = to;
    dirty = true;
    resetFrameSamples();
    finish(true);
    return true;
  }

  function project(): ProjectedNode[] {
    return nodeMeshes.map(({ node, mesh }) => {
      const point = mesh.position.clone().project(camera);
      return {
        id: node.id,
        x: toProjectedPercent(point.x, false),
        y: toProjectedPercent(point.y, true),
      };
    });
  }

  function advanceFlight(time: number): void {
    if (flight === undefined) {
      return;
    }
    const progress = (time - flight.start) / flight.duration;
    pose = interpolatePose(flight.from, flight.to, progress, flight.arc);
    dirty = true;
    if (progress >= 1) {
      const { finish } = flight;
      flight = undefined;
      finish(true);
    }
  }

  function resetFrameSamples(): void {
    frameSamples = [];
    lastFrameAt = undefined;
  }

  /** Замер — промежуток между двумя отрисовками подряд: он включает стоимость прошлого кадра. */
  function sampleFrame(time: number): void {
    if (lastFrameAt !== undefined) {
      frameSamples.push(time - lastFrameAt);
    }
    lastFrameAt = time;
  }

  /** Перелёт закончился: медленный — сигнал снизить качество; замеры начинаются заново. */
  function reviewFrames(): void {
    const slow = checkSlowFrames(frameSamples);
    resetFrameSamples();
    if (slow) {
      onSlowFrames();
    }
  }

  function renderFrame(time: number): void {
    const flying = flight !== undefined;
    advanceFlight(time);
    if (!dirty) {
      lastFrameAt = undefined;
      return;
    }
    dirty = false;
    camera.position.set(pose.position.x, pose.position.y, pose.position.z);
    camera.lookAt(pose.target.x, pose.target.y, pose.target.z);
    camera.updateMatrixWorld();
    frames.render();
    onFrame(project());
    if (flying) {
      sampleFrame(time);
      if (flight === undefined) {
        reviewFrames();
      }
    }
  }

  function resize(width: number, height: number): void {
    if (width <= 0 || height <= 0) {
      return;
    }
    aspect = width / height;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    frames.setSize(width, height);
    if (flight === undefined) {
      pose = getCameraPose(descriptor, targetId, aspect);
    }
    dirty = true;
  }

  /** Пока контекста нет, цикл стоит; после восстановления Three.js заново загрузит ресурсы. */
  function handleContextLost(): void {
    renderer.setAnimationLoop(null);
  }

  function handleContextRestored(): void {
    dirty = true;
    renderer.setAnimationLoop(renderFrame);
  }

  const stopContextGuard = watchContextLoss(canvas, {
    timeoutMs: CONTEXT_RESTORE_TIMEOUT_MS,
    onLost: handleContextLost,
    onRestored: handleContextRestored,
    onGiveUp: onContextLost,
  });

  function dispose(): void {
    renderer.setAnimationLoop(null);
    stopContextGuard();
    flight?.finish(false);
    flight = undefined;
    clearContent();
    geometries.clear();
    materials.clear();
    assets.dispose();
    disposeObject(backdrop);
    if (shipMesh !== undefined) {
      disposeObject(shipMesh, modelResources);
      shipMesh = undefined;
    }
    if (trailLine !== undefined) {
      disposeObject(trailLine);
    }
    frames.dispose();
    renderer.dispose();
    // Иначе контекст живёт до сборки мусора: при частой смене экранов браузер упрётся в лимит
    // контекстов (около 16) и начнёт отнимать их у живых сцен.
    renderer.forceContextLoss();
  }

  renderer.setAnimationLoop(renderFrame);

  return { setScene, setShip, focus, skipFlight, resize, dispose };
}
