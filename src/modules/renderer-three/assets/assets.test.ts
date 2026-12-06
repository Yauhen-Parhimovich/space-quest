import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { SPACE_ASSETS } from './assets.constants.ts';
import { AssetKind, AssetLicense, AssetTier } from './assets.enums.ts';
import { findAsset, getAssetUrl } from './assets.utils.ts';
import type { SpaceAsset } from './assets.types.ts';

const moon: SpaceAsset = {
  id: 'moon',
  kind: AssetKind.COLOR_MAP,
  files: { [AssetTier.FULL]: 'moon-2k.webp', [AssetTier.LIGHT]: 'moon-1k.webp' },
  title: 'Moon',
  author: 'NASA',
  source: 'https://example.org/moon',
  license: AssetLicense.PUBLIC_DOMAIN,
};

describe('asset registry', () => {
  it('has unique ids per kind', () => {
    const keys = SPACE_ASSETS.map((asset) => `${asset.kind}:${asset.id}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('records an https source and an allowed license for every asset', () => {
    const licenses: readonly string[] = Object.values(AssetLicense);
    for (const asset of SPACE_ASSETS) {
      expect(licenses).toContain(asset.license);
    }
    // У арта проекта нет страницы первоисточника: в `source` — чем и когда сделан.
    for (const asset of SPACE_ASSETS.filter((item) => item.license !== AssetLicense.PROJECT_ART)) {
      expect(asset.source).toMatch(/^https:\/\//);
    }
  });

  it('keeps project art to painted backdrops', () => {
    for (const asset of SPACE_ASSETS.filter((item) => item.license === AssetLicense.PROJECT_ART)) {
      expect(asset.kind).toBe(AssetKind.PAINTING);
    }
  });

  it('lists every file in the media licenses', () => {
    const licenses = readFileSync(
      new URL('../../../apps/space/public/media/LICENSES.md', import.meta.url),
      'utf8',
    );
    for (const asset of SPACE_ASSETS) {
      for (const file of Object.values(asset.files)) {
        expect(licenses).toContain(`\`${file}\``);
      }
    }
  });

  it('ships textures as WebP and models as glb', () => {
    for (const asset of SPACE_ASSETS) {
      const extension = asset.kind === AssetKind.MODEL ? '.glb' : '.webp';
      for (const file of Object.values(asset.files)) {
        expect(file.endsWith(extension)).toBe(true);
      }
    }
  });
});

describe('asset utils', () => {
  it('finds an asset by id and kind', () => {
    expect(findAsset([moon], 'moon', [AssetKind.COLOR_MAP, AssetKind.DATA_MAP])).toBe(moon);
    expect(findAsset([moon], 'moon', [AssetKind.MODEL])).toBeUndefined();
    expect(findAsset([moon], 'mars', [AssetKind.COLOR_MAP])).toBeUndefined();
  });

  it('builds the file url for the quality tier', () => {
    expect(getAssetUrl(moon, AssetTier.LIGHT, '/space/')).toBe('/space/media/moon-1k.webp');
    expect(getAssetUrl(moon, AssetTier.FULL, '/space/')).toBe('/space/media/moon-2k.webp');
  });
});
