import { readFileSync } from 'node:fs';
import {
  Box3,
  BoxGeometry,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Vector3,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Object3D } from 'three';

import { QualityPreset } from '@modules/renderer';
import type { SceneBody } from '@modules/renderer';

import { ASSET_DIR, AssetKind, AssetTier, findAsset, SPACE_ASSETS, SpaceModel } from '../assets';
import {
  BODY_RADIUS,
  MODEL_TRIANGLE_BUDGET,
  SHIP_HULL,
  STATION_MODEL_SPAN,
  THREE_QUALITY,
} from '../model';
import { buildStationModel, countTriangles } from './bodies.ts';
import { collectResources, disposeObject } from './dispose.ts';
import { collectMeshes, fitModel } from './models.ts';
import { buildShipModel } from './ship.ts';

const body: SceneBody = { light: '#e6c799', base: '#9b6537', shadow: '#342014' };
const lights = { bays: ['#ffcc66', '#66ccff', '#ff8866'], beacon: '#ffeeaa' };
const models = new Map<SpaceModel, Object3D>();

/** Модель реестра из `public/media` — тот же файл, что грузит браузер. */
async function parseModel(id: SpaceModel): Promise<Object3D> {
  const asset = findAsset(SPACE_ASSETS, id, [AssetKind.MODEL]);
  if (asset === undefined) {
    throw new Error(`model ${id} is not in the registry`);
  }
  const file = readFileSync(
    new URL(
      `../../../apps/space/public/${ASSET_DIR}${asset.files[AssetTier.FULL]}`,
      import.meta.url,
    ),
  );
  const data = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
  const gltf = await new GLTFLoader().parseAsync(data, '');
  return gltf.scene;
}

function getModel(id: SpaceModel): Object3D {
  const model = models.get(id);
  if (model === undefined) {
    throw new Error(`model ${id} is not parsed`);
  }
  return model;
}

function getSize(object: Object3D): Vector3 {
  return new Box3().setFromObject(object).getSize(new Vector3());
}

beforeAll(async () => {
  const entries = await Promise.all(
    Object.values(SpaceModel).map(async (id) => [id, await parseModel(id)] as const),
  );
  for (const [id, model] of entries) {
    models.set(id, model);
  }
});

describe('registry models', () => {
  it.each(Object.values(SpaceModel))('keep %s within the model triangle budget', (id) => {
    expect(countTriangles(getModel(id))).toBeLessThanOrEqual(MODEL_TRIANGLE_BUDGET);
  });

  it('are loaded only on the presets with models', () => {
    expect(THREE_QUALITY[QualityPreset.HIGH].models).toBe(true);
    expect(THREE_QUALITY[QualityPreset.MEDIUM].models).toBe(true);
    expect(THREE_QUALITY[QualityPreset.LOW].models).toBe(false);
  });
});

describe('fitModel', () => {
  it('scales the longest side to the size and centers the model', () => {
    const box = new Mesh(new BoxGeometry(4, 2, 1));
    box.position.set(10, 0, 0);
    const fitted = fitModel(box, 1);
    const bounds = new Box3().setFromObject(fitted);

    expect(getSize(fitted).x).toBeCloseTo(1);
    expect(getSize(fitted).y).toBeCloseTo(0.5);
    expect(bounds.getCenter(new Vector3()).length()).toBeCloseTo(0);
  });
});

describe('buildShipModel', () => {
  it('paints every mesh of the model in the hull and keeps its geometry shared', () => {
    const hull = new MeshStandardMaterial({ color: '#d95b43' });
    const model = getModel(SpaceModel.SHIP);
    const ship = buildShipModel(model, hull);
    const shared = collectResources(model);
    const hullMeshes = collectMeshes(ship).filter((mesh) => mesh.material === hull);

    expect(hullMeshes.length).toBe(collectMeshes(model).length);
    expect(hullMeshes.every((mesh) => shared.has(mesh.geometry))).toBe(true);
  });

  it('fits the ship into the hull length, nose up, engines at the tail', () => {
    const ship = buildShipModel(getModel(SpaceModel.SHIP), new MeshStandardMaterial());
    // Корпус без огней: ореолы двигателей выходят за хвост.
    const [hull] = ship.children;
    if (hull === undefined) {
      throw new Error('ship without a hull');
    }
    const size = getSize(hull);
    const engines = ship.children.filter(
      (child) => child instanceof Mesh && child.material instanceof MeshBasicMaterial,
    );

    expect(size.y).toBeCloseTo(SHIP_HULL.length);
    expect(size.y).toBeGreaterThan(size.x);
    expect(engines).toHaveLength(2);
    expect(engines.every((engine) => engine.position.y < 0)).toBe(true);
  });
});

describe('buildStationModel', () => {
  it('fits the model into the ring span with its own palette materials', () => {
    const model = getModel(SpaceModel.STATION);
    const station = buildStationModel(model, body, THREE_QUALITY[QualityPreset.HIGH]);
    station.rotation.set(0, 0, 0);
    const shared = collectResources(model);
    const materials = [...collectResources(station)].filter(
      (resource) => resource instanceof Material,
    );

    expect(getSize(station).x).toBeCloseTo(2 * BODY_RADIUS * STATION_MODEL_SPAN, 1);
    expect(materials.length).toBeGreaterThan(0);
    expect(materials.every((material) => !shared.has(material))).toBe(true);
    expect(materials.every((material) => material instanceof MeshStandardMaterial)).toBe(true);
  });

  it('lights the bays along the truss and the beacon above the model', () => {
    const model = getModel(SpaceModel.STATION);
    const bare = buildStationModel(model, body, THREE_QUALITY[QualityPreset.HIGH]);
    const lit = buildStationModel(model, body, THREE_QUALITY[QualityPreset.HIGH], lights);

    // Отсеки — по огню на каждый, маяк — мачта и огонь.
    expect(lit.children.length - bare.children.length).toBe(lights.bays.length + 2);
  });
});

describe('disposeObject', () => {
  it('keeps the shared resources of a model', () => {
    const model = getModel(SpaceModel.STATION);
    const shared = collectResources(model);
    const station = buildStationModel(model, body, THREE_QUALITY[QualityPreset.HIGH]);
    let disposed = 0;
    for (const resource of shared) {
      resource.addEventListener('dispose', () => {
        disposed += 1;
      });
    }
    disposeObject(station, shared);

    expect(disposed).toBe(0);
  });
});
