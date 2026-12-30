import {
  AssetLicense,
  AssetTier,
  FlightLayer,
  GalaxyBackdrop,
  HologramAsset,
  RoomBackdrop,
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
 * Нарисованный фон станции: арт проекта (ChatGPT / Gemini по промптам из дизайн-материалов),
 * WebP — исходная ширина в полном наборе и 960 px в лёгком.
 */
function createStationPainting(id: StationBackdrop, width: number): SpaceAsset {
  return {
    id,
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
    files: { [AssetTier.FULL]: `${id}-${width}.webp`, [AssetTier.LIGHT]: `${id}-960.webp` },
    title: `Room backdrop — ${id.replace('room-', '')}`,
    author: 'Dev Quest author (ChatGPT / Gemini)',
    source: 'AI art made for the project, 2026-12-05',
    license: AssetLicense.PROJECT_ART,
  };
}

/**
 * Лаборатория кейса (ChatGPT, `space-prompts.md` §4; `madeOn` — дата картинки): WebP 1672 px в
 * полном наборе и 960 px в лёгком.
 */
function createCaseRoomPainting(id: RoomBackdrop, madeOn: string): SpaceAsset {
  return {
    id,
    files: { [AssetTier.FULL]: `${id}-1672.webp`, [AssetTier.LIGHT]: `${id}-960.webp` },
    title: `Mission lab — ${id.replace('room-', '').toUpperCase()}`,
    author: 'Dev Quest author (ChatGPT / Gemini)',
    source: `AI art made for the project, ${madeOn}`,
    license: AssetLicense.PROJECT_ART,
  };
}

function createVistaPainting(id: VistaBackdrop, width: number): SpaceAsset {
  return {
    id,
    files: { [AssetTier.FULL]: `${id}-${width}.webp`, [AssetTier.LIGHT]: `${id}-960.webp` },
    title: `Vista backdrop — ${id.replace('vista-', '')}`,
    author: 'Dev Quest author (ChatGPT / Gemini)',
    source: 'AI art made for the project, 2026-12-05',
    license: AssetLicense.PROJECT_ART,
  };
}

/**
 * Голограмма миссии (ChatGPT, `space-prompts.md` §6; `madeOn` — дата картинки): WebP 816 px в
 * полном наборе и 480 px в лёгком — на экране она не выше половины комнаты.
 */
function createHologram(id: HologramAsset, madeOn: string): SpaceAsset {
  return {
    id,
    files: { [AssetTier.FULL]: `${id}-816.webp`, [AssetTier.LIGHT]: `${id}-480.webp` },
    title: `Mission hologram — ${id.replace('hologram-', '').toUpperCase()}`,
    author: 'Dev Quest author (ChatGPT / Gemini)',
    source: `AI art made for the project, ${madeOn}`,
    license: AssetLicense.PROJECT_ART,
  };
}

/** Слой полёта за кораблём (ChatGPT): полный и лёгкий файл, ширина в имени. */
function createFlightLayer(
  id: FlightLayer,
  full: number,
  light: number,
  title: string,
  date = '2026-12-09',
): SpaceAsset {
  return {
    id,
    files: { [AssetTier.FULL]: `${id}-${full}.webp`, [AssetTier.LIGHT]: `${id}-${light}.webp` },
    title,
    author: 'Dev Quest author (ChatGPT / Gemini)',
    source: `AI art made for the project, ${date}`,
    license: AssetLicense.PROJECT_ART,
  };
}

/** Маска живого фона (9.R16) в половину ширины (836 px): по ней шейдер ставит детали по планам. */
function withLiveMask(asset: SpaceAsset): SpaceAsset {
  return { ...asset, liveMask: `${asset.id}-layers-836.webp` };
}

/** Реестр ассетов Space: источник и лицензия каждого файла. */
export const SPACE_ASSETS: readonly SpaceAsset[] = [
  withLiveMask(createStationPainting(StationBackdrop.FORGE, 1672)),
  withLiveMask(createStationPainting(StationBackdrop.HELIX, 1672)),
  withLiveMask(createStationPainting(StationBackdrop.CHRONOS, 1672)),
  withLiveMask(createStationPainting(StationBackdrop.ASTERION, 1672)),
  withLiveMask(createStationPainting(StationBackdrop.NEXUS, 1672)),
  withLiveMask(createStationPainting(StationBackdrop.RELAY, 1672)),
  withLiveMask(createStationPainting(StationBackdrop.ECHO, 1672)),
  withLiveMask(createGalaxyPainting(GalaxyBackdrop.SYSTEM)),
  withLiveMask(createRoomPainting(RoomBackdrop.LAB, 1536)),
  withLiveMask(createCaseRoomPainting(RoomBackdrop.CASE_G01, '2026-12-13')),
  withLiveMask(createCaseRoomPainting(RoomBackdrop.CASE_G02, '2026-12-13')),
  withLiveMask(createCaseRoomPainting(RoomBackdrop.CASE_G03, '2026-12-13')),
  withLiveMask(createCaseRoomPainting(RoomBackdrop.CASE_G04, '2026-12-15')),
  withLiveMask(createCaseRoomPainting(RoomBackdrop.CASE_G05, '2026-12-13')),
  withLiveMask(createCaseRoomPainting(RoomBackdrop.CASE_G06, '2026-12-13')),
  withLiveMask(createCaseRoomPainting(RoomBackdrop.CASE_H01, '2026-12-14')),
  withLiveMask(createCaseRoomPainting(RoomBackdrop.CASE_H02, '2026-12-14')),
  withLiveMask(createCaseRoomPainting(RoomBackdrop.CASE_H03, '2026-12-14')),
  withLiveMask(createCaseRoomPainting(RoomBackdrop.CASE_H04, '2026-12-15')),
  createHologram(HologramAsset.CASE_G01, '2026-12-26'),
  createHologram(HologramAsset.CASE_G02, '2026-12-26'),
  createHologram(HologramAsset.CASE_G03, '2026-12-29'),
  createHologram(HologramAsset.CASE_G04, '2026-12-27'),
  createHologram(HologramAsset.CASE_G05, '2026-12-27'),
  createHologram(HologramAsset.CASE_G06, '2026-12-27'),
  createHologram(HologramAsset.CASE_H01, '2026-12-28'),
  createHologram(HologramAsset.CASE_H02, '2026-12-29'),
  createHologram(HologramAsset.CASE_H03, '2026-12-28'),
  createHologram(HologramAsset.CASE_H04, '2026-12-29'),
  createVistaPainting(VistaBackdrop.PLANET, 1536),
  createFlightLayer(
    FlightLayer.SHIP,
    940,
    600,
    'Flight layer — ship DQ-01, rear view',
    '2026-12-23',
  ),
  createFlightLayer(FlightLayer.SKY, 1763, 960, 'Flight layer — sky panorama'),
  createFlightLayer(FlightLayer.ASTEROIDS, 960, 480, 'Flight layer — asteroids'),
];

/**
 * Бюджет трафика всех ассетов реестра по набору (КиБ, файлы как есть — WebP уже сжат).
 * Проверяется `npm run size:check`; поднимать только с обоснованием в PR. 9.R12: NASA-текстуры
 * и модели сняты — 4096 / 1536 → 3072 / 1280. 9.R15: лаборатории кейсов (~200 / ~70 КиБ каждая,
 * до 10 штук) — 3072 / 1280 → 4608 / 1792; посетитель за визит миссии грузит одну комнату.
 * 9.R15b: слои живых фонов 9.R16 (~500 КиБ) съели запас, H-01…H-03 плотнее (~210 КиБ) — full
 * 4608 → 5120 под оставшиеся G-04 и H-04; light не меняется.
 * 9.R16: слои живого фона (~40–50 КиБ на сцену) входят в полный набор. 9.R16d: лаборатории со
 * слоями (~120 КиБ на комнату) — запаса 5120 хватает на G-02 и `room-lab`, дальше поднимать.
 * 9.R16d2: слои G-01, G-03, G-05 (~130 КиБ на комнату, занято 5344) — full 5120 → 5632;
 * посетитель за визит грузит одну комнату со слоями, остальные комнаты 9.R16d3 — поднять там.
 * 9.R16d3: слои G-06, H-01, H-02, H-03 (~140 КиБ на комнату, занято ≈5900) — full 5632 → 6144;
 * за визит по-прежнему грузится одна комната со слоями.
 * 9.R15c: последние комнаты G-04 и H-04 со слоями (~380 и ~460 КиБ, занято ≈6740) — full
 * 6144 → 7168; реестр лабораторий полный, light укладывается в 1792.
 * 10.S8: голограммы миссий (~55 / ~20 КиБ каждая, 10 штук) — посетитель за визит миссии грузит
 * одну; G-01 укладывается в запас, light поднять с партией FORGE.
 * 10.S8b: FORGE (6 голограмм, ~60 / ~25 КиБ, light занято ≈1866) — light 1792 → 2048 с запасом
 * под HELIX (G-04, G-05, H-04, ещё ~75 КиБ); full укладывается в 7168.
 * 10.S8c: HELIX (G-04, G-05, H-04, ~60 / ~25 КиБ) — light занято ≈1939, бюджеты без изменений.
 */
export const ASSET_TRAFFIC_BUDGET_KIB: Readonly<Record<AssetTier, number>> = {
  [AssetTier.FULL]: 7168,
  [AssetTier.LIGHT]: 2048,
};
