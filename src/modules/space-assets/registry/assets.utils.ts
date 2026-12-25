import { ASSET_DIR } from './assets.constants.ts';
import { AssetTier } from './assets.enums.ts';
import type { SpaceAsset } from './assets.types.ts';

/** Ассет реестра по id; `undefined` — такого нет. */
export function findAsset(registry: readonly SpaceAsset[], id: string): SpaceAsset | undefined {
  return registry.find((asset) => asset.id === id);
}

/** Адрес файла ассета для набора качества от базового адреса приложения (`/space/`). */
export function getAssetUrl(asset: SpaceAsset, tier: AssetTier, baseUrl: string): string {
  return `${baseUrl}${ASSET_DIR}${asset.files[tier]}`;
}

/** Все файлы ассета для набора качества: маска живого фона входит только в полный набор. */
export function listAssetFiles(asset: SpaceAsset, tier: AssetTier): string[] {
  const file = asset.files[tier];
  return tier === AssetTier.FULL && asset.liveMask !== undefined ? [file, asset.liveMask] : [file];
}

/** Адрес маски живого фона; у ассета без маски — `undefined`. */
export function getLiveMaskUrl(asset: SpaceAsset, baseUrl: string): string | undefined {
  return asset.liveMask === undefined ? undefined : `${baseUrl}${ASSET_DIR}${asset.liveMask}`;
}
