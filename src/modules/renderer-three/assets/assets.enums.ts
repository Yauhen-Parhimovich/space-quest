/**
 * Закрытые наборы значений ассетов Space в виде const-object enum (`erasableSyntaxOnly`
 * запрещает TypeScript `enum`).
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/**
 * Вид ассета: цветовая текстура (sRGB — альбедо, облака), текстура данных (линейная — нормали,
 * шероховатость, рельеф), модель glTF и нарисованный фон экрана (картинка, не текстура сцены).
 */
export const AssetKind = {
  COLOR_MAP: 'color-map',
  DATA_MAP: 'data-map',
  MODEL: 'model',
  PAINTING: 'painting',
} as const;
export type AssetKind = ValueOf<typeof AssetKind>;

/** Набор файлов ассета: полный — для `high` и `medium`, лёгкий (меньшие текстуры) — для `low`. */
export const AssetTier = {
  FULL: 'full',
  LIGHT: 'light',
} as const;
export type AssetTier = ValueOf<typeof AssetTier>;

/**
 * Лицензии, допустимые для ассетов Space без отдельного согласования: PD и CC0 — для чужих файлов,
 * `PROJECT_ART` — арт, сделанный для проекта его автором (генерация ChatGPT / Gemini / Figma AI).
 */
export const AssetLicense = {
  PUBLIC_DOMAIN: 'public-domain',
  CC0: 'cc0',
  PROJECT_ART: 'project-art',
} as const;
export type AssetLicense = ValueOf<typeof AssetLicense>;

/**
 * Карты поверхностей планет (id в реестре): яркость реальных глобальных карт тел Солнечной
 * системы. Цвета планете даёт её палитра (`SceneBody`), карта — только рельеф и рисунок.
 */
export const PlanetMap = {
  MOON: 'moon',
  MERCURY: 'mercury',
  JUPITER: 'jupiter',
  EARTH: 'earth',
} as const;
export type PlanetMap = ValueOf<typeof PlanetMap>;

/**
 * Карты поверхностей малых тел (id в реестре): яркость глобальных карт реальных лун. Луны на
 * орбите малы на экране — им хватает 1024×512 в полном наборе и 512×256 в лёгком.
 */
export const MoonMap = {
  MIMAS: 'mimas',
} as const;
export type MoonMap = ValueOf<typeof MoonMap>;

/**
 * Модели glTF (id в реестре): корабль свободного полёта и станция. Геометрия реальных аппаратов
 * NASA; окраску корабля и оттенок станции даёт приложение, модель — только форма.
 */
export const SpaceModel = {
  SHIP: 'space-shuttle',
  STATION: 'iss',
} as const;
export type SpaceModel = ValueOf<typeof SpaceModel>;

/** Нарисованные фоны станций (id в реестре): по одному на сектор и станцию Asterion. */
export const StationBackdrop = {
  FORGE: 'station-forge',
  HELIX: 'station-helix',
  CHRONOS: 'station-chronos',
  ASTERION: 'station-asterion',
  NEXUS: 'station-nexus',
  RELAY: 'station-relay',
  ECHO: 'station-echo',
} as const;
export type StationBackdrop = ValueOf<typeof StationBackdrop>;

/**
 * Нарисованные фоны карты галактики (id в реестре). `SYSTEM` — живая звёздная система (картинка
 * автора 07.12): ядро с тремя орбитами-«атомом», семь планет со своими станциями.
 */
export const GalaxyBackdrop = {
  SYSTEM: 'galaxy-system',
} as const;
export type GalaxyBackdrop = ValueOf<typeof GalaxyBackdrop>;

/**
 * Нарисованные фоны помещений (id в реестре). `LAB` — лаборатория станции (концепт G): фон
 * песочниц, временный и для миссий до `lab-empty.png` — замена новым файлом под тем же id.
 */
export const RoomBackdrop = {
  LAB: 'room-lab',
} as const;
export type RoomBackdrop = ValueOf<typeof RoomBackdrop>;

/**
 * Нарисованные виды космоса (id в реестре): фоны HUD-экранов без своего места в мире.
 * `PLANET` — планета крупно на туманности (концепт E): архитектура и журнал в расфокусе.
 */
export const VistaBackdrop = {
  PLANET: 'vista-planet',
} as const;
export type VistaBackdrop = ValueOf<typeof VistaBackdrop>;

/**
 * Слои полёта за кораблём (9.R10, id в реестре): корабль DQ-01 на прозрачном фоне, небо-панорама
 * (бесшовная по горизонтали) и лист из 6 астероидов сеткой 3×2.
 */
export const FlightLayer = {
  SHIP: 'ship-dq01',
  SKY: 'ship-sky',
  ASTEROIDS: 'ship-asteroids',
} as const;
export type FlightLayer = ValueOf<typeof FlightLayer>;

/**
 * Чем занимается точка фона: миссия сектора, раздел Professional, канал связи RELAY, фрагмент
 * сигнала ECHO, отсек Asterion или слой миссии на пультах лаборатории. Точки одного вида
 * заполняются по порядку; лишние не видны.
 */
export const BackdropSlot = {
  MISSION: 'mission',
  SECTION: 'section',
  CHANNEL: 'channel',
  FRAGMENT: 'fragment',
  BAY: 'bay',
  STATION: 'station',
  LAYER: 'layer',
} as const;
export type BackdropSlot = ValueOf<typeof BackdropSlot>;
