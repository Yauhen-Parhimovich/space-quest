import { SRGBColorSpace } from 'three';
import type { Object3D, Texture } from 'three';

import { AssetKind, findAsset, getAssetUrl } from '../assets';
import { disposeModel } from './dispose.ts';
import type { SpaceAsset } from '../assets';
import type { AssetLoader, AssetLoaderOptions } from './assetLoader.types.ts';

/**
 * Загрузчик ассетов сцены: файл набора качества из реестра, один запрос на ассет (повторные
 * вызовы получают тот же промис), ошибка — предупреждение и `undefined` вместо исключения:
 * сцена остаётся на процедурной заглушке. Всё загруженное освобождается в `dispose`.
 */
export function createAssetLoader(options: AssetLoaderOptions): AssetLoader {
  const { registry, baseUrl, tier, fetchers } = options;
  const textures = new Map<string, Promise<Texture | undefined>>();
  const models = new Map<string, Promise<Object3D | undefined>>();
  const releases: Array<() => void> = [];
  let disposed = false;

  async function request<T>(
    id: string,
    asset: SpaceAsset | undefined,
    fetch: (url: string, kind: AssetKind) => Promise<T>,
    release: (resource: T) => void,
  ): Promise<T | undefined> {
    if (asset === undefined) {
      console.warn(`asset "${id}": not in the registry`);
      return undefined;
    }
    const url = getAssetUrl(asset, tier, baseUrl);
    try {
      const resource = await fetch(url, asset.kind);
      if (disposed) {
        release(resource);
        return undefined;
      }
      releases.push(() => {
        release(resource);
      });
      return resource;
    } catch (error: unknown) {
      console.warn(`asset "${id}": failed to load ${url}`, error);
      return undefined;
    }
  }

  async function load<T>(
    cache: Map<string, Promise<T | undefined>>,
    id: string,
    kinds: readonly AssetKind[],
    fetch: (url: string, kind: AssetKind) => Promise<T>,
    release: (resource: T) => void,
  ): Promise<T | undefined> {
    const cached = cache.get(id);
    if (cached !== undefined) {
      return cached;
    }
    // После `dispose` ничего не грузим и не кэшируем.
    const pending = request(
      id,
      disposed ? undefined : findAsset(registry, id, kinds),
      fetch,
      release,
    );
    if (!disposed) {
      cache.set(id, pending);
    }
    return pending;
  }

  async function fetchTexture(url: string, kind: AssetKind): Promise<Texture> {
    const texture = await fetchers.texture(url);
    // Цветовые текстуры хранятся в sRGB; текстуры данных (нормали, рельеф) — линейные.
    if (kind === AssetKind.COLOR_MAP) {
      texture.colorSpace = SRGBColorSpace;
    }
    return texture;
  }

  async function loadTexture(id: string): Promise<Texture | undefined> {
    return load(
      textures,
      id,
      [AssetKind.COLOR_MAP, AssetKind.DATA_MAP],
      fetchTexture,
      (texture) => {
        texture.dispose();
      },
    );
  }

  async function loadModel(id: string): Promise<Object3D | undefined> {
    return load(models, id, [AssetKind.MODEL], async (url) => fetchers.model(url), disposeModel);
  }

  function dispose(): void {
    disposed = true;
    for (const release of releases) {
      release();
    }
    releases.length = 0;
    textures.clear();
    models.clear();
  }

  return { loadTexture, loadModel, dispose };
}
