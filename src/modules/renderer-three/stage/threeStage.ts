import {
  AmbientLight,
  BufferGeometry,
  DirectionalLight,
  Float32BufferAttribute,
  Group,
  Line,
  LineBasicMaterial,
  Material,
  Mesh,
  MeshStandardMaterial,
  OctahedronGeometry,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';
import type { Object3D } from 'three';

import { SceneKind, SceneNodeKind } from '@modules/renderer';
import type { SceneDescriptor, SceneNode } from '@modules/renderer';

import {
  buildStarPositions,
  getCameraPose,
  interpolatePose,
  toProjectedPercent,
  toWorldPoint,
} from '../core';
import { BODY_RADIUS, CAMERA_FOV, NODE_RADIUS } from '../model';
import type { CameraPose, ProjectedNode, ThreeStage, ThreeStageOptions } from '../model';

type Flight = {
  from: CameraPose;
  to: CameraPose;
  start: number;
  duration: number;
  finish: (arrived: boolean) => void;
};

type NodeMesh = {
  node: SceneNode;
  mesh: Mesh<BufferGeometry, MeshStandardMaterial>;
};

/** Освобождает GPU-ресурсы объекта: геометрию и материалы (Three.js сам этого не делает). */
function disposeObject(object: Object3D): void {
  object.traverse((child) => {
    if (child instanceof Mesh || child instanceof Line || child instanceof Points) {
      // Three.js типизирует geometry/material шире (any): сужаем через instanceof.
      const geometry: unknown = child.geometry;
      const material: unknown = child.material;
      if (geometry instanceof BufferGeometry) {
        geometry.dispose();
      }
      const materials: unknown[] = Array.isArray(material) ? material : [material];
      for (const item of materials) {
        if (item instanceof Material) {
          item.dispose();
        }
      }
    }
  });
}

/**
 * Императивная Three.js-сцена для `ThreeRenderHost`. Рисует только по необходимости (смена
 * сцены, размера, перелёт), а не каждый кадр. Бросает исключение, если WebGL недоступен, —
 * компонент превращает его в `error`.
 */
export function createThreeStage(options: ThreeStageOptions): ThreeStage {
  const { canvas, quality, palette, onFrame, onContextLost } = options;
  const renderer = new WebGLRenderer({ canvas, antialias: quality.antialias });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality.maxPixelRatio));
  renderer.setClearColor(palette.background);

  const scene = new Scene();
  const camera = new PerspectiveCamera(CAMERA_FOV, 1, 0.1, 200);
  const sun = new DirectionalLight(0xffffff, 2);
  sun.position.set(6, 8, 10);
  scene.add(new AmbientLight(0xffffff, 0.5), sun);

  const starGeometry = new BufferGeometry();
  starGeometry.setAttribute(
    'position',
    new Float32BufferAttribute(buildStarPositions(quality.starCount), 3),
  );
  const stars = new Points(starGeometry, new PointsMaterial({ color: palette.star, size: 0.12 }));
  scene.add(stars);

  const content = new Group();
  scene.add(content);

  let descriptor: SceneDescriptor = { kind: SceneKind.GALAXY, nodes: [] };
  let nodeMeshes: NodeMesh[] = [];
  let targetId: string | undefined;
  let aspect = 1;
  let pose = getCameraPose(descriptor, undefined, aspect);
  let flight: Flight | undefined;
  let dirty = true;

  function createNodeMesh(node: SceneNode): NodeMesh {
    const radius = NODE_RADIUS[node.kind];
    const geometry =
      node.kind === SceneNodeKind.STATION
        ? new OctahedronGeometry(radius)
        : new SphereGeometry(radius, quality.segments, quality.segments / 2);
    const mesh = new Mesh(
      geometry,
      new MeshStandardMaterial({ color: palette.node, roughness: 0.6, metalness: 0.1 }),
    );
    const point = toWorldPoint(node.position);
    mesh.position.set(point.x, point.y, point.z);
    return { node, mesh };
  }

  function createBody(kind: SceneKind): Mesh {
    const geometry =
      kind === SceneKind.STATION
        ? new OctahedronGeometry(BODY_RADIUS)
        : new SphereGeometry(BODY_RADIUS, quality.segments, quality.segments / 2);
    return new Mesh(
      geometry,
      new MeshStandardMaterial({
        color: palette.body,
        emissive: palette.node,
        emissiveIntensity: 0.08,
      }),
    );
  }

  /** Маршрут галактики: соседние по порядку системы соединены линией. */
  function createRoute(nodes: readonly SceneNode[]): Line {
    const points = nodes.map((node) => {
      const point = toWorldPoint(node.position);
      return new Vector3(point.x, point.y, point.z);
    });
    const material = new LineBasicMaterial({
      color: palette.route,
      transparent: true,
      opacity: 0.6,
    });
    return new Line(new BufferGeometry().setFromPoints(points), material);
  }

  function highlightTarget(): void {
    for (const { node, mesh } of nodeMeshes) {
      const isTarget = node.id === targetId;
      mesh.material.emissive.set(isTarget ? palette.target : palette.background);
      mesh.material.emissiveIntensity = isTarget ? 0.6 : 0;
    }
  }

  function clearContent(): void {
    disposeObject(content);
    content.clear();
    nodeMeshes = [];
  }

  function setScene(next: SceneDescriptor): void {
    clearContent();
    descriptor = next;
    nodeMeshes = next.nodes.map(createNodeMesh);
    content.add(...nodeMeshes.map((item) => item.mesh));
    if (next.kind === SceneKind.GALAXY) {
      if (next.nodes.length > 1) {
        content.add(createRoute(next.nodes));
      }
    } else {
      content.add(createBody(next.kind));
    }
    highlightTarget();
    dirty = true;
  }

  function focus(id: string | undefined, durationMs: number): Promise<boolean> {
    targetId = id;
    highlightTarget();
    flight?.finish(false);
    flight = undefined;
    const to = getCameraPose(descriptor, id, aspect);
    dirty = true;
    if (durationMs <= 0) {
      pose = to;
      return Promise.resolve(true);
    }
    return new Promise((resolve) => {
      flight = { from: pose, to, start: performance.now(), duration: durationMs, finish: resolve };
    });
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
    pose = interpolatePose(flight.from, flight.to, progress);
    dirty = true;
    if (progress >= 1) {
      const { finish } = flight;
      flight = undefined;
      finish(true);
    }
  }

  function renderFrame(time: number): void {
    advanceFlight(time);
    if (!dirty) {
      return;
    }
    dirty = false;
    camera.position.set(pose.position.x, pose.position.y, pose.position.z);
    camera.lookAt(pose.target.x, pose.target.y, pose.target.z);
    camera.updateMatrixWorld();
    renderer.render(scene, camera);
    onFrame(project());
  }

  function resize(width: number, height: number): void {
    if (width <= 0 || height <= 0) {
      return;
    }
    aspect = width / height;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    if (flight === undefined) {
      pose = getCameraPose(descriptor, targetId, aspect);
    }
    dirty = true;
  }

  /** Без `preventDefault` браузер не попытается восстановить контекст; восстановление — 6.1b. */
  function handleContextLost(event: Event): void {
    event.preventDefault();
    onContextLost();
  }

  function dispose(): void {
    renderer.setAnimationLoop(null);
    canvas.removeEventListener('webglcontextlost', handleContextLost);
    flight?.finish(false);
    flight = undefined;
    clearContent();
    disposeObject(stars);
    renderer.dispose();
  }

  canvas.addEventListener('webglcontextlost', handleContextLost);
  renderer.setAnimationLoop(renderFrame);

  return { setScene, focus, resize, dispose };
}
