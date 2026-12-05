import {
  Box3,
  ConeGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Shape,
  SphereGeometry,
} from 'three';
import type { Object3D } from 'three';

import {
  ATMOSPHERE_OPACITY,
  LIGHT_HALO_SCALE,
  SHIP_CANOPY,
  SHIP_ENGINE,
  SHIP_HULL,
  SHIP_MODEL_ENGINE_SPREAD,
  SHIP_MODEL_TURN,
  SHIP_WINGS,
} from '../model';
import { createGlowMaterial } from './bodies.ts';
import { collectMeshes, fitModel } from './models.ts';
import type { ThreeQuality } from '../model';

/** Стреловидные крылья: плоский контур «наконечником» вперёд, выдавленный на толщину. */
function createWingsGeometry(): ExtrudeGeometry {
  const { span, chord, thickness } = SHIP_WINGS;
  const outline = new Shape();
  outline.moveTo(0, chord * 0.6);
  outline.lineTo(span / 2, -chord * 0.4);
  outline.lineTo(0, -chord * 0.2);
  outline.lineTo(-span / 2, -chord * 0.4);
  outline.closePath();
  const geometry = new ExtrudeGeometry(outline, { depth: thickness, bevelEnabled: false });
  geometry.translate(0, 0, -thickness / 2);
  return geometry;
}

/** Огонь двигателя: яркий шар с аддитивным ореолом. */
function createEngine(x: number, y: number): Mesh {
  const engine = new Mesh(
    new SphereGeometry(SHIP_ENGINE.radius, 6, 4),
    new MeshBasicMaterial({ color: SHIP_ENGINE.color }),
  );
  engine.add(
    new Mesh(
      new SphereGeometry(SHIP_ENGINE.radius * LIGHT_HALO_SCALE, 6, 4),
      createGlowMaterial(SHIP_ENGINE.color, ATMOSPHERE_OPACITY * 2),
    ),
  );
  engine.position.set(x, y, 0);
  return engine;
}

/**
 * Корабль свободного полёта из примитивов, остриём вдоль +y (вверх по экрану): сплюснутый корпус
 * и крылья в материале `hull` (его цвет — окраска корабля), кабина, два огня двигателя сзади.
 * Курс приложение задаёт поворотом группы вокруг z.
 */
export function buildShip(hull: MeshStandardMaterial, quality: ThreeQuality): Group {
  const body = new Mesh(
    new ConeGeometry(
      SHIP_HULL.radius,
      SHIP_HULL.length,
      Math.max(6, Math.round(quality.segments / 4)),
    ),
    hull,
  );
  body.scale.z = SHIP_HULL.flatten;
  const wings = new Mesh(createWingsGeometry(), hull);
  wings.position.y = -SHIP_HULL.length * 0.15;
  const canopy = new Mesh(
    new SphereGeometry(SHIP_CANOPY.radius, 8, 6),
    new MeshStandardMaterial({
      color: SHIP_CANOPY.color,
      emissive: SHIP_CANOPY.color,
      emissiveIntensity: 0.4,
      roughness: 0.2,
      metalness: 0.3,
    }),
  );
  canopy.position.set(0, SHIP_CANOPY.offsetY, SHIP_HULL.radius * SHIP_HULL.flatten * 0.6);
  const tail = -SHIP_HULL.length / 2;
  const ship = new Group();
  ship.add(
    body,
    wings,
    canopy,
    createEngine(-SHIP_ENGINE.offsetX, tail),
    createEngine(SHIP_ENGINE.offsetX, tail),
  );
  return ship;
}

/**
 * Корабль на модели glTF (`SpaceModel.SHIP`) вместо примитивов: модель вписана в длину корпуса и
 * развёрнута остриём вдоль +y, все её меши — в материале `hull` (окраска корабля), два огня
 * двигателя по бокам хвоста. Геометрии модели общие с загрузчиком — освобождает их он.
 */
export function buildShipModel(model: Object3D, hull: MeshStandardMaterial): Group {
  const body = model.clone();
  for (const mesh of collectMeshes(body)) {
    mesh.material = hull;
  }
  const fitted = fitModel(body, SHIP_HULL.length);
  fitted.rotation.z = SHIP_MODEL_TURN;
  const box = new Box3().setFromObject(fitted);
  const spread = box.max.x * SHIP_MODEL_ENGINE_SPREAD;
  const ship = new Group();
  ship.add(fitted, createEngine(-spread, box.min.y), createEngine(spread, box.min.y));
  return ship;
}
