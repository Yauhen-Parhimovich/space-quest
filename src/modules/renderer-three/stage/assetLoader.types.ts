import type { Object3D, Texture } from 'three';

import type { AssetTier, SpaceAsset } from '../assets';

/** Как получить ресурс по адресу; в тестах — подделки без сети и WebGL. */
export type AssetFetchers = {
  texture: (url: string) => Promise<Texture>;
  model: (url: string) => Promise<Object3D>;
};

export type AssetLoaderOptions = {
  registry: readonly SpaceAsset[];
  /** Базовый адрес приложения (`/space/`). */
  baseUrl: string;
  /** Набор файлов по пресету качества (`ThreeQuality.assetTier`). */
  tier: AssetTier;
  fetchers: AssetFetchers;
};

/**
 * Ленивые ассеты сцены. Каждый грузится один раз и живёт до `dispose`; `undefined` — ассета нет
 * в реестре, загрузка упала или загрузчик уже освобождён: тело остаётся процедурной заглушкой.
 */
export type AssetLoader = {
  loadTexture: (id: string) => Promise<Texture | undefined>;
  /** Модель общая для всех вызовов: на сцену ставить её `clone()` (геометрии общие). */
  loadModel: (id: string) => Promise<Object3D | undefined>;
  /** Освободить всё загруженное; то, что ещё грузится, освобождается по прибытии. */
  dispose: () => void;
};
