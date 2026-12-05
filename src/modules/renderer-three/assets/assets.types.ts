import type { AssetKind, AssetLicense, AssetTier } from './assets.enums.ts';

/**
 * Запись реестра ассетов: файлы по наборам качества и происхождение. Лицензия проверяется по
 * первоисточнику (`source`) до добавления записи.
 */
export type SpaceAsset = {
  id: string;
  kind: AssetKind;
  /** Пути файлов относительно `ASSET_DIR`: текстуры — WebP, модели — glTF (`.glb`, meshopt). */
  files: Readonly<Record<AssetTier, string>>;
  title: string;
  author: string;
  /** Страница первоисточника, где указана лицензия. */
  source: string;
  license: AssetLicense;
};
