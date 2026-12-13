import { ASSET_DIR } from './assets.constants.ts';
import { AssetTier } from './assets.enums.ts';
import type { LiveLayerUrls, SpaceAsset } from './assets.types.ts';

/** Ассет реестра по id; `undefined` — такого нет. */
export function findAsset(registry: readonly SpaceAsset[], id: string): SpaceAsset | undefined {
  return registry.find((asset) => asset.id === id);
}

/** Адрес файла ассета для набора качества от базового адреса приложения (`/space/`). */
export function getAssetUrl(asset: SpaceAsset, tier: AssetTier, baseUrl: string): string {
  return `${baseUrl}${ASSET_DIR}${asset.files[tier]}`;
}

/** Все файлы ассета для набора качества: слои живого фона входят только в полный набор. */
export function listAssetFiles(asset: SpaceAsset, tier: AssetTier): string[] {
  const { layers } = asset;
  if (tier !== AssetTier.FULL || !layers) {
    return [asset.files[tier]];
  }
  const plates =
    layers.plateMid === undefined ? [layers.plateFar] : [layers.plateMid, layers.plateFar];
  return [asset.files[tier], layers.mask, ...plates];
}

/** Адреса слоёв живого фона; у ассета без слоёв — `undefined`. */
export function getLayerUrls(asset: SpaceAsset, baseUrl: string): LiveLayerUrls | undefined {
  const { layers } = asset;
  if (!layers) {
    return undefined;
  }
  const dir = `${baseUrl}${ASSET_DIR}`;
  return {
    mask: `${dir}${layers.mask}`,
    plateMid: `${dir}${layers.plateMid ?? layers.plateFar}`,
    plateFar: `${dir}${layers.plateFar}`,
  };
}
