import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { SPACE_ASSETS } from './assets.constants.ts';
import { AssetLicense, AssetTier } from './assets.enums.ts';
import { findAsset, getAssetUrl, getLayerUrls, listAssetFiles } from './assets.utils.ts';
import type { SpaceAsset } from './assets.types.ts';

const moon: SpaceAsset = {
  id: 'moon',
  files: { [AssetTier.FULL]: 'moon-2k.webp', [AssetTier.LIGHT]: 'moon-1k.webp' },
  title: 'Moon',
  author: 'NASA',
  source: 'https://example.org/moon',
  license: AssetLicense.PUBLIC_DOMAIN,
};

describe('asset registry', () => {
  it('has unique ids', () => {
    const ids = SPACE_ASSETS.map((asset) => asset.id);
    expect(new Set(ids).size).toBe(ids.length);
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

  it('lists every file in the media licenses', () => {
    const licenses = readFileSync(
      new URL('../../../apps/space/public/media/LICENSES.md', import.meta.url),
      'utf8',
    );
    for (const asset of SPACE_ASSETS) {
      for (const file of listAssetFiles(asset, AssetTier.FULL)) {
        expect(licenses).toContain(`\`${file}\``);
      }
      for (const file of listAssetFiles(asset, AssetTier.LIGHT)) {
        expect(licenses).toContain(`\`${file}\``);
      }
    }
  });

  it('ships pictures as WebP', () => {
    for (const asset of SPACE_ASSETS) {
      for (const file of [AssetTier.FULL, AssetTier.LIGHT].flatMap((tier) =>
        listAssetFiles(asset, tier),
      )) {
        expect(file.endsWith('.webp')).toBe(true);
      }
    }
  });
});

describe('asset utils', () => {
  it('finds an asset by id', () => {
    expect(findAsset([moon], 'moon')).toBe(moon);
    expect(findAsset([moon], 'mars')).toBeUndefined();
  });

  it('builds the file url for the quality tier', () => {
    expect(getAssetUrl(moon, AssetTier.LIGHT, '/space/')).toBe('/space/media/moon-1k.webp');
    expect(getAssetUrl(moon, AssetTier.FULL, '/space/')).toBe('/space/media/moon-2k.webp');
  });

  it('adds live layers to the full tier only', () => {
    const layered: SpaceAsset = { ...moon, layers: { mask: 'm.webp', plateFar: 'f.webp' } };
    expect(listAssetFiles(layered, AssetTier.FULL)).toEqual(['moon-2k.webp', 'm.webp', 'f.webp']);
    expect(listAssetFiles(layered, AssetTier.LIGHT)).toEqual(['moon-1k.webp']);
    expect(listAssetFiles(moon, AssetTier.FULL)).toEqual(['moon-2k.webp']);
  });

  it('falls back to the far plate without a mid plate', () => {
    const layered: SpaceAsset = { ...moon, layers: { mask: 'm.webp', plateFar: 'f.webp' } };
    expect(getLayerUrls(layered, '/space/')).toEqual({
      mask: '/space/media/m.webp',
      plateMid: '/space/media/f.webp',
      plateFar: '/space/media/f.webp',
    });
    expect(getLayerUrls(moon, '/space/')).toBeUndefined();
  });
});
