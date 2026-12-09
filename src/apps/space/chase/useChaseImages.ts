import { shallowRef, watch } from 'vue';
import type { ShallowRef } from 'vue';

import { QualityPreset } from '@modules/renderer';
import {
  AssetKind,
  AssetTier,
  findAsset,
  FlightLayer,
  getAssetUrl,
  SPACE_ASSETS,
} from '@modules/renderer-three';

import type { ChaseImages } from './chase.types.ts';

/** Сторона спрайта станции, px: концепт станции в мягкой круглой маске. */
const stationSpriteSize = 640;
/** Сила тона окраски поверх корпуса: картинка остаётся узнаваемой. */
const hullTintAlpha = 0.28;

function getLayerUrl(id: string, tier: AssetTier): string | undefined {
  const asset = findAsset(SPACE_ASSETS, id, [AssetKind.PAINTING]);
  return asset ? getAssetUrl(asset, tier, import.meta.env.BASE_URL) : undefined;
}

/** Картинка по адресу; без адреса или при ошибке — `undefined` (слой просто не рисуется). */
async function loadImage(url: string | undefined): Promise<HTMLImageElement | undefined> {
  if (url === undefined) {
    return undefined;
  }
  const image = new Image();
  image.decoding = 'async';
  image.src = url;
  try {
    await image.decode();
    return image;
  } catch {
    return undefined;
  }
}

function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/** Станция — фон её экрана в мягкой круглой маске: края уходят в космос. */
function buildStationSprite(image: HTMLImageElement): CanvasImageSource {
  const size = stationSpriteSize;
  const canvas = createCanvas(size, size);
  const context = canvas.getContext('2d');
  if (!context) {
    return image;
  }
  const scale = (size / Math.min(image.naturalWidth, image.naturalHeight)) * 1.05;
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  context.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
  context.globalCompositeOperation = 'destination-in';
  const mask = context.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.18,
    size / 2,
    size / 2,
    size / 2,
  );
  mask.addColorStop(0, 'rgba(0, 0, 0, 1)');
  mask.addColorStop(1, 'rgba(0, 0, 0, 0)');
  context.fillStyle = mask;
  context.fillRect(0, 0, size, size);
  return canvas;
}

/** Окраска корабля (награда 7.5): лёгкий тон цвета поверх корпуса, прозрачный фон не трогается. */
function buildTintedShip(image: HTMLImageElement, hull: string | undefined): CanvasImageSource {
  if (hull === undefined) {
    return image;
  }
  const canvas = createCanvas(image.naturalWidth, image.naturalHeight);
  const context = canvas.getContext('2d');
  if (!context) {
    return image;
  }
  context.drawImage(image, 0, 0);
  context.globalCompositeOperation = 'source-atop';
  context.globalAlpha = hullTintAlpha;
  context.fillStyle = hull;
  context.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}

/**
 * Картинки слоёв полёта: корабль, небо, лист астероидов — сразу; станции — по запросу, когда
 * впервые попадают в кадр. На `low` — лёгкий набор. `version` растёт с каждой загрузкой:
 * статичный кадр по нему перерисовывается.
 */
export function useChaseImages(
  quality: QualityPreset,
  hull: () => string | undefined,
): { images: ChaseImages; version: ShallowRef<number> } {
  const tier = quality === QualityPreset.LOW ? AssetTier.LIGHT : AssetTier.FULL;
  const version = shallowRef(0);
  const stations = new Map<string, CanvasImageSource | undefined>();
  let shipImage: HTMLImageElement | undefined;

  const images: ChaseImages = {
    ship: undefined,
    sky: undefined,
    asteroids: undefined,
    station: getStation,
  };

  function bump(): void {
    version.value += 1;
  }

  function getStation(id: string): CanvasImageSource | undefined {
    if (!stations.has(id)) {
      stations.set(id, undefined);
      void loadStation(id);
    }
    return stations.get(id);
  }

  async function loadStation(id: string): Promise<void> {
    const image = await loadImage(getLayerUrl(`station-${id}`, tier));
    if (image) {
      stations.set(id, buildStationSprite(image));
      bump();
    }
  }

  /** Корабль, небо и астероиды грузятся параллельно; каждый слой появляется, как только готов. */
  async function loadShip(): Promise<void> {
    shipImage = await loadImage(getLayerUrl(FlightLayer.SHIP, tier));
    applyHull();
  }

  async function loadSky(): Promise<void> {
    images.sky = await loadImage(getLayerUrl(FlightLayer.SKY, tier));
    bump();
  }

  async function loadAsteroids(): Promise<void> {
    images.asteroids = await loadImage(getLayerUrl(FlightLayer.ASTEROIDS, tier));
    bump();
  }

  function applyHull(): void {
    if (shipImage) {
      images.ship = buildTintedShip(shipImage, hull());
      bump();
    }
  }

  void loadShip();
  void loadSky();
  void loadAsteroids();

  watch(hull, applyHull);

  return { images, version };
}
