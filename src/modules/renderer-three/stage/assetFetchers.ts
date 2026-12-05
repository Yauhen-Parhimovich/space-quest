import { TextureLoader } from 'three';
import type { Object3D, Texture } from 'three';

import type { AssetFetchers } from './assetLoader.types.ts';

const textureLoader = new TextureLoader();

function fetchTexture(url: string): Promise<Texture> {
  return textureLoader.loadAsync(url);
}

/**
 * glTF-загрузчик и декодер meshopt — отдельные ленивые чанки: их тянет только первая модель.
 * Декодер meshopt — JS со встроенным WebAssembly, отдельных файлов раздавать не нужно.
 */
async function fetchModel(url: string): Promise<Object3D> {
  const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([
    import('three/examples/jsm/loaders/GLTFLoader.js'),
    import('three/examples/jsm/libs/meshopt_decoder.module.js'),
  ]);
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url);
  return gltf.scene;
}

/** Загрузка из сети: текстуры через `TextureLoader` (WebP браузер декодирует сам), модели — glTF. */
export const assetFetchers: AssetFetchers = { texture: fetchTexture, model: fetchModel };
