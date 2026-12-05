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

/** Освобождает GPU-ресурсы объекта: геометрию и материалы (Three.js сам этого не делает). */
export function disposeObject(object: Object3D): void {
  object.traverse((child) => {
    if (child instanceof Mesh || child instanceof Line || child instanceof Points) {
      const geometry: unknown = child.geometry;
      if (geometry instanceof BufferGeometry) {
        geometry.dispose();
      }
    }
    for (const material of getMaterials(child)) {
      material.dispose();
    }
  });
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
