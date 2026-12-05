import { Box3, Group, Mesh, Vector3 } from 'three';
import type { Object3D } from 'three';

/**
 * Вписывает модель в размер: наибольшее измерение её рамки — `size`, центр рамки — в начале
 * координат обёртки. Модель (клон из загрузчика) ставится внутрь обёртки как есть.
 */
export function fitModel(model: Object3D, size: number): Group {
  const box = new Box3().setFromObject(model);
  const extent = box.getSize(new Vector3());
  const center = box.getCenter(new Vector3());
  model.position.sub(center);
  const holder = new Group();
  holder.scale.setScalar(size / Math.max(extent.x, extent.y, extent.z));
  holder.add(model);
  return holder;
}

/** `instanceof Mesh` даёт `Mesh<any>`; предикат сужает до `Mesh` с типами по умолчанию. */
function isMesh(object: Object3D): object is Mesh {
  return object instanceof Mesh;
}

/** Меши объекта — чтобы заменить их материалы (`traverse` не даёт менять свой параметр). */
export function collectMeshes(object: Object3D): Mesh[] {
  const meshes: Mesh[] = [];
  object.traverse((child) => {
    if (isMesh(child)) {
      meshes.push(child);
    }
  });
  return meshes;
}
