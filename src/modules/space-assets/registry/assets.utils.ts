import { ASSET_DIR } from './assets.constants.ts';
import type { AssetTier } from './assets.enums.ts';
import type { SpaceAsset } from './assets.types.ts';

/** Ассет реестра по id; `undefined` — такого нет. */
export function findAsset(registry: readonly SpaceAsset[], id: string): SpaceAsset | undefined {
  return registry.find((asset) => asset.id === id);
}

/** Адрес файла ассета для набора качества от базового адреса приложения (`/space/`). */
export function getAssetUrl(asset: SpaceAsset, tier: AssetTier, baseUrl: string): string {
  return `${baseUrl}${ASSET_DIR}${asset.files[tier]}`;
}
