import { Group, Mesh, MeshStandardMaterial, SphereGeometry, SRGBColorSpace, Texture } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Object3D } from 'three';

import { AssetKind, AssetLicense, AssetTier } from '../assets';
import { createAssetLoader } from './assetLoader.ts';
import type { SpaceAsset } from '../assets';
import type { AssetFetchers } from './assetLoader.types.ts';

function createAsset(id: string, kind: AssetKind): SpaceAsset {
  const extension = kind === AssetKind.MODEL ? 'glb' : 'webp';
  return {
    id,
    kind,
    files: {
      [AssetTier.FULL]: `${id}-2k.${extension}`,
      [AssetTier.LIGHT]: `${id}-1k.${extension}`,
    },
    title: id,
    author: 'NASA',
    source: 'https://example.org',
    license: AssetLicense.PUBLIC_DOMAIN,
  };
}

const registry = [
  createAsset('moon', AssetKind.COLOR_MAP),
  createAsset('moon-bump', AssetKind.DATA_MAP),
  createAsset('ship', AssetKind.MODEL),
];

function createModel(): Object3D {
  const model = new Group();
  model.add(new Mesh(new SphereGeometry(1), new MeshStandardMaterial({ map: new Texture() })));
  return model;
}

function createFetchers(): AssetFetchers {
  return {
    texture: vi.fn<AssetFetchers['texture']>(async () => Promise.resolve(new Texture())),
    model: vi.fn<AssetFetchers['model']>(async () => Promise.resolve(createModel())),
  };
}

function createLoader(fetchers: AssetFetchers, tier: AssetTier = AssetTier.FULL) {
  return createAssetLoader({ registry, baseUrl: '/space/', tier, fetchers });
}

describe('createAssetLoader', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads the file of the quality tier once per asset', async () => {
    const fetchers = createFetchers();
    const loader = createLoader(fetchers, AssetTier.LIGHT);
    const [first, second] = await Promise.all([
      loader.loadTexture('moon'),
      loader.loadTexture('moon'),
    ]);
    expect(first).toBeInstanceOf(Texture);
    expect(second).toBe(first);
    expect(fetchers.texture).toHaveBeenCalledTimes(1);
    expect(fetchers.texture).toHaveBeenCalledWith('/space/media/moon-1k.webp');
  });

  it('marks color maps as sRGB and leaves data maps linear', async () => {
    const loader = createLoader(createFetchers());
    const color = await loader.loadTexture('moon');
    const data = await loader.loadTexture('moon-bump');
    expect(color?.colorSpace).toBe(SRGBColorSpace);
    expect(data?.colorSpace).not.toBe(SRGBColorSpace);
  });

  it('resolves to undefined for an unknown asset or a failed load', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const fetchers = createFetchers();
    vi.mocked(fetchers.model).mockRejectedValueOnce(new Error('404'));
    const loader = createLoader(fetchers);
    expect(await loader.loadTexture('mars')).toBeUndefined();
    expect(await loader.loadTexture('ship')).toBeUndefined();
    expect(await loader.loadModel('ship')).toBeUndefined();
    expect(warn).toHaveBeenCalledTimes(3);
  });

  it('disposes loaded resources, including model textures', async () => {
    const loader = createLoader(createFetchers());
    const texture = await loader.loadTexture('moon');
    const model = await loader.loadModel('ship');
    const textureDispose = vi.spyOn(Texture.prototype, 'dispose');
    loader.dispose();
    expect(textureDispose).toHaveBeenCalledTimes(2);
    expect(texture).toBeDefined();
    expect(model).toBeDefined();
    expect(await loader.loadTexture('moon')).toBeUndefined();
  });

  it('disposes a resource that arrives after dispose', async () => {
    const texture = new Texture();
    const dispose = vi.spyOn(texture, 'dispose');
    const fetchers = createFetchers();
    const loader = createLoader(fetchers);
    // Сцену освобождают, пока файл ещё в пути.
    vi.mocked(fetchers.texture).mockImplementationOnce(async () => {
      loader.dispose();
      return Promise.resolve(texture);
    });
    expect(await loader.loadTexture('moon')).toBeUndefined();
    expect(dispose).toHaveBeenCalledTimes(1);
  });
});
