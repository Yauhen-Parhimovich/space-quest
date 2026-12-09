import {
  AssetKind,
  AssetLicense,
  AssetTier,
  FlightLayer,
  GalaxyBackdrop,
  MoonMap,
  PlanetMap,
  RoomBackdrop,
  SpaceModel,
  StationBackdrop,
  VistaBackdrop,
} from './assets.enums.ts';
import type { SpaceAsset } from './assets.types.ts';

/**
 * Каталог ассетов внутри приложения Space (`src/apps/space/public/`), от его базового адреса.
 * Не `assets/`: туда Vite кладёт чанки с хэшем, и хостинг кэширует их навсегда (`immutable`).
 */
export const ASSET_DIR = 'media/';

/**
 * Карта поверхности планеты: яркость в оттенках серого, растянутая на весь диапазон (данные, не
 * цвет — без перевода из sRGB), 2048×1024 в полном наборе и 1024×512 в лёгком.
 */
function createPlanetMap(
  id: PlanetMap,
  origin: Pick<SpaceAsset, 'title' | 'author' | 'source' | 'license'>,
): SpaceAsset {
  return {
    id,
    kind: AssetKind.DATA_MAP,
    files: { [AssetTier.FULL]: `${id}-2k.webp`, [AssetTier.LIGHT]: `${id}-1k.webp` },
    ...origin,
  };
}

/** Карта поверхности луны: как у планеты, но вдвое меньше — 1024×512 и 512×256. */
function createMoonMap(
  id: MoonMap,
  origin: Pick<SpaceAsset, 'title' | 'author' | 'source' | 'license'>,
): SpaceAsset {
  return {
    id,
    kind: AssetKind.DATA_MAP,
    files: { [AssetTier.FULL]: `${id}-1k.webp`, [AssetTier.LIGHT]: `${id}-512.webp` },
    ...origin,
  };
}

/**
 * Модель glTF: один файл на оба набора — текстур у моделей нет, а на `low` (лёгкий набор) модели не
 * грузятся вовсе (`ThreeQuality.models`), там остаётся процедурный вид.
 */
function createModel(
  id: SpaceModel,
  origin: Pick<SpaceAsset, 'title' | 'author' | 'source' | 'license'>,
): SpaceAsset {
  const file = `${id}.glb`;
  return {
    id,
    kind: AssetKind.MODEL,
    files: { [AssetTier.FULL]: file, [AssetTier.LIGHT]: file },
    ...origin,
  };
}

/**
 * Нарисованный фон станции: арт проекта (ChatGPT / Gemini по промптам из дизайн-материалов),
 * WebP — исходная ширина в полном наборе и 960 px в лёгком.
 */
function createStationPainting(id: StationBackdrop, width: number): SpaceAsset {
  return {
    id,
    kind: AssetKind.PAINTING,
    files: { [AssetTier.FULL]: `${id}-${width}.webp`, [AssetTier.LIGHT]: `${id}-960.webp` },
    title: `Station backdrop — ${id.replace('station-', '')}`,
    author: 'Dev Quest author (ChatGPT / Gemini)',
    source: 'AI art made for the project, 2026-12-06',
    license: AssetLicense.PROJECT_ART,
  };
}

/**
 * Нарисованный фон карты галактики: звёздная система (ChatGPT), WebP 1672 px в полном наборе
 * и 960 px в лёгком.
 */
function createGalaxyPainting(id: GalaxyBackdrop): SpaceAsset {
  return {
    id,
    kind: AssetKind.PAINTING,
    files: { [AssetTier.FULL]: `${id}-1672.webp`, [AssetTier.LIGHT]: `${id}-960.webp` },
    title: 'Galaxy backdrop — star system with stations',
    author: 'Dev Quest author (ChatGPT / Gemini)',
    source: 'AI art made for the project, 2026-12-07',
    license: AssetLicense.PROJECT_ART,
  };
}

/**
 * Нарисованный фон помещения: концепт из дизайн-материалов (ChatGPT / Gemini), WebP — исходная
 * ширина в полном наборе и 960 px в лёгком.
 */
function createRoomPainting(id: RoomBackdrop, width: number): SpaceAsset {
  return {
    id,
    kind: AssetKind.PAINTING,
    files: { [AssetTier.FULL]: `${id}-${width}.webp`, [AssetTier.LIGHT]: `${id}-960.webp` },
    title: `Room backdrop — ${id.replace('room-', '')}`,
    author: 'Dev Quest author (ChatGPT / Gemini)',
    source: 'AI art made for the project, 2026-12-05',
    license: AssetLicense.PROJECT_ART,
  };
}

function createVistaPainting(id: VistaBackdrop, width: number): SpaceAsset {
  return {
    id,
    kind: AssetKind.PAINTING,
    files: { [AssetTier.FULL]: `${id}-${width}.webp`, [AssetTier.LIGHT]: `${id}-960.webp` },
    title: `Vista backdrop — ${id.replace('vista-', '')}`,
    author: 'Dev Quest author (ChatGPT / Gemini)',
    source: 'AI art made for the project, 2026-12-05',
    license: AssetLicense.PROJECT_ART,
  };
}

/** Слой полёта за кораблём (ChatGPT, 2026-12-09): полный и лёгкий файл, ширина в имени. */
function createFlightLayer(
  id: FlightLayer,
  full: number,
  light: number,
  title: string,
): SpaceAsset {
  return {
    id,
    kind: AssetKind.PAINTING,
    files: { [AssetTier.FULL]: `${id}-${full}.webp`, [AssetTier.LIGHT]: `${id}-${light}.webp` },
    title,
    author: 'Dev Quest author (ChatGPT / Gemini)',
    source: 'AI art made for the project, 2026-12-09',
    license: AssetLicense.PROJECT_ART,
  };
}

/** Реестр ассетов Space: источник и лицензия каждого файла. */
export const SPACE_ASSETS: readonly SpaceAsset[] = [
  createPlanetMap(PlanetMap.MOON, {
    title: 'CGI Moon Kit — LROC color map',
    author: "NASA's Scientific Visualization Studio",
    source: 'https://svs.gsfc.nasa.gov/4720/',
    license: AssetLicense.PUBLIC_DOMAIN,
  }),
  createPlanetMap(PlanetMap.MERCURY, {
    title: 'Enhanced Color Mercury Map (PIA17386)',
    author:
      'NASA/Johns Hopkins University Applied Physics Laboratory/Carnegie Institution of Washington',
    source: 'https://science.nasa.gov/photojournal/enhanced-color-mercury-map/',
    license: AssetLicense.PUBLIC_DOMAIN,
  }),
  createPlanetMap(PlanetMap.JUPITER, {
    title: "Cassini's Best Maps of Jupiter — Cylindrical Map (PIA07782)",
    author: 'NASA/JPL/Space Science Institute',
    source: 'https://science.nasa.gov/photojournal/cassinis-best-maps-of-jupiter-cylindrical-map/',
    license: AssetLicense.PUBLIC_DOMAIN,
  }),
  createPlanetMap(PlanetMap.EARTH, {
    title: 'Blue Marble — 2048×1024 map',
    author: "NASA's Scientific Visualization Studio",
    source: 'https://svs.gsfc.nasa.gov/2915/',
    license: AssetLicense.PUBLIC_DOMAIN,
  }),
  createMoonMap(MoonMap.MIMAS, {
    title: 'Mimas Global Map — June 2017 (PIA17214)',
    author: 'NASA/JPL-Caltech/Space Science Institute',
    source: 'https://images.nasa.gov/details/PIA17214',
    license: AssetLicense.PUBLIC_DOMAIN,
  }),
  createModel(SpaceModel.SHIP, {
    title: 'Space Shuttle (B)',
    author: 'NASA (NASA 3D Resources)',
    source:
      'https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/Space%20Shuttle%20(B)',
    license: AssetLicense.PUBLIC_DOMAIN,
  }),
  createModel(SpaceModel.STATION, {
    title: 'International Space Station (ISS) (A)',
    author: 'NASA (NASA 3D Resources)',
    source:
      'https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/International%20Space%20Station%20(ISS)%20(A)',
    license: AssetLicense.PUBLIC_DOMAIN,
  }),
  createStationPainting(StationBackdrop.FORGE, 1672),
  createStationPainting(StationBackdrop.HELIX, 1672),
  createStationPainting(StationBackdrop.CHRONOS, 1672),
  createStationPainting(StationBackdrop.ASTERION, 1672),
  createStationPainting(StationBackdrop.NEXUS, 1672),
  createStationPainting(StationBackdrop.RELAY, 1672),
  createStationPainting(StationBackdrop.ECHO, 1672),
  createGalaxyPainting(GalaxyBackdrop.SYSTEM),
  createRoomPainting(RoomBackdrop.LAB, 1536),
  createVistaPainting(VistaBackdrop.PLANET, 1536),
  createFlightLayer(FlightLayer.SHIP, 1280, 800, 'Flight layer — ship DQ-01'),
  createFlightLayer(FlightLayer.SKY, 1763, 960, 'Flight layer — sky panorama'),
  createFlightLayer(FlightLayer.ASTEROIDS, 960, 480, 'Flight layer — asteroids'),
];

/**
 * Бюджет трафика всех ассетов реестра по набору (КиБ, файлы как есть — WebP и glTF уже сжаты).
 * Проверяется `npm run size:check`; поднимать только с обоснованием в PR.
 */
export const ASSET_TRAFFIC_BUDGET_KIB: Readonly<Record<AssetTier, number>> = {
  [AssetTier.FULL]: 4096,
  [AssetTier.LIGHT]: 1536,
};
