/**
 * Закрытые наборы значений ассетов Space в виде const-object enum (`erasableSyntaxOnly`
 * запрещает TypeScript `enum`).
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Набор файлов ассета: полный — для `high` и `medium`, лёгкий (меньшая ширина) — для `low`. */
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
 * песочниц и миссий кейсов без своей комнаты. `CASE_*` — свои лаборатории кейсов (9.R15): у
 * каждой своё помещение, ракурс и эмиттер голо-ядра.
 */
export const RoomBackdrop = {
  LAB: 'room-lab',
  CASE_G01: 'room-g-01',
  CASE_G02: 'room-g-02',
  CASE_G03: 'room-g-03',
  CASE_G04: 'room-g-04',
  CASE_G05: 'room-g-05',
  CASE_G06: 'room-g-06',
  CASE_H01: 'room-h-01',
  CASE_H02: 'room-h-02',
  CASE_H03: 'room-h-03',
  CASE_H04: 'room-h-04',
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
 * Голограммы миссий (10.S8, id в реестре): нарисованная метафора кейса на чёрном фоне — ложится
 * на комнату наложением `screen`. Голограмма есть у каждого из 10 кейсов.
 */
export const HologramAsset = {
  CASE_G01: 'hologram-g-01',
  CASE_G02: 'hologram-g-02',
  CASE_G03: 'hologram-g-03',
  CASE_G04: 'hologram-g-04',
  CASE_G05: 'hologram-g-05',
  CASE_G06: 'hologram-g-06',
  CASE_H01: 'hologram-h-01',
  CASE_H02: 'hologram-h-02',
  CASE_H03: 'hologram-h-03',
  CASE_H04: 'hologram-h-04',
} as const;
export type HologramAsset = ValueOf<typeof HologramAsset>;

/**
 * Слои полёта за кораблём (9.R10, id в реестре): корабль DQ-01 на прозрачном фоне, небо-панорама
 * (бесшовная по горизонтали) и лист из 6 астероидов сеткой 3×2.
 */
export const FlightLayer = {
  SHIP: 'ship-dq01-rear',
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

/**
 * Виды живых деталей нарисованного фона (9.R16b, лабораторные — 9.R16d): точечные детали с разметкой в долях кадра.
 * Детали без разметки (звёзды, пыль, течение туманности, свечение по цвету) считает шейдер сцены.
 */
export const LiveEffectKind = {
  /** Челнок по кривой Безье: огонь двигателя и след. */
  SHUTTLE: 'shuttle',
  /** Маяк или мигающая лампа: короткий яркий импульс с ореолом. */
  BEACON: 'beacon',
  /** Свечение эллипсом: медленно дышит. */
  GLOW: 'glow',
  /** Кольцо (эллипс): по нему бежит огонь. */
  RING: 'ring',
  /** Искры (сварка): короткие вспышки в случайных точках прямоугольника. */
  SPARKS: 'sparks',
  /** Голо-эмблема (эллипс): по кольцам эмблемы вращаются световые дуги. */
  ROTOR: 'rotor',
  /** Лазер (отрезок): пульсирует, по нему бежит блик. */
  LASER: 'laser',
  /** Экран (прямоугольник): мерцание, строки и полоса обновления. */
  SCREEN: 'screen',
  /** Луч или колонна света (прямоугольник): вверх поднимается мерцание. */
  BEAM: 'beam',
  /** Лампа (прямоугольник): изредка подмигивает — на миг темнеет. */
  FLICKER: 'flicker',
} as const;
export type LiveEffectKind = ValueOf<typeof LiveEffectKind>;
