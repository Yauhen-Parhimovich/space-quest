import { BufferGeometry, Line, Material, Mesh, Points, Texture } from 'three';
import type { Object3D } from 'three';

function getMaterials(object: Object3D): Material[] {
  if (!(object instanceof Mesh || object instanceof Line || object instanceof Points)) {
    return [];
  }
  // Three.js типизирует material шире (any): сужаем через instanceof.
  const material: unknown = object.material;
  const items: unknown[] = Array.isArray(material) ? material : [material];
  return items.flatMap((item): Material[] => (item instanceof Material ? [item] : []));
}

/** Ресурсы, которые объект берёт взаймы: освобождает их владелец, а не объект. */
type SharedResources = ReadonlySet<BufferGeometry | Material>;

/**
 * Освобождает GPU-ресурсы объекта: геометрию и материалы (Three.js сам этого не делает), кроме
 * общих (`shared`) — например, геометрий загруженной модели, которыми владеет загрузчик ассетов.
 */
export function disposeObject(object: Object3D, shared: SharedResources = new Set()): void {
  object.traverse((child) => {
    if (child instanceof Mesh || child instanceof Line || child instanceof Points) {
      const geometry: unknown = child.geometry;
      if (geometry instanceof BufferGeometry && !shared.has(geometry)) {
        geometry.dispose();
      }
    }
    for (const material of getMaterials(child)) {
      if (!shared.has(material)) {
        material.dispose();
      }
    }
  });
}

/** Геометрии и материалы объекта — чтобы передать их в `disposeObject` как общие. */
export function collectResources(object: Object3D): Set<BufferGeometry | Material> {
  const resources = new Set<BufferGeometry | Material>();
  object.traverse((child) => {
    if (child instanceof Mesh || child instanceof Line || child instanceof Points) {
      const geometry: unknown = child.geometry;
      if (geometry instanceof BufferGeometry) {
        resources.add(geometry);
      }
    }
    for (const material of getMaterials(child)) {
      resources.add(material);
    }
  });
  return resources;
}

/**
 * Освобождает загруженную модель целиком: кроме геометрий и материалов — текстуры материалов
 * (у моделей сцены их нет, у glTF — свои).
 */
export function disposeModel(model: Object3D): void {
  model.traverse((child) => {
    for (const material of getMaterials(child)) {
      for (const value of Object.values(material)) {
        if (value instanceof Texture) {
          value.dispose();
        }
      }
    }
  });
  disposeObject(model);
}
