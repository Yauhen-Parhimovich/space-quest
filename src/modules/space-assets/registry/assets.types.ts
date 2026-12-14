import type { AssetLicense, AssetTier, BackdropSlot, LiveEffectKind } from './assets.enums.ts';

/**
 * Запись реестра ассетов: файлы по наборам качества и происхождение. Лицензия проверяется по
 * первоисточнику (`source`) до добавления записи.
 */
export type SpaceAsset = {
  id: string;
  /** Пути файлов относительно `ASSET_DIR`: картинки WebP. */
  files: Readonly<Record<AssetTier, string>>;
  title: string;
  author: string;
  /** Страница первоисточника, где указана лицензия; у арта проекта — чем и когда сделан. */
  source: string;
  license: AssetLicense;
  /** Слои живого фона (9.R16): только полный набор, в лёгком и 2D не грузятся. */
  layers?: LiveLayerFiles;
};

/**
 * Файлы слоёв живого фона, производные от картинки (маски по карте глубины, фоны дорисованы
 * LaMa), в половину ширины исходника. `mask` — lossless RGBA: R — глубина дальнего плана, G — маска
 * ближнего, B — маска среднего. `plateMid` — фон без ближнего плана (нет — берётся `plateFar`),
 * `plateFar` — без ближнего и среднего.
 */
export type LiveLayerFiles = { mask: string; plateMid?: string; plateFar: string };

/** Адреса слоёв живого фона: у каждого плана свой файл (без среднего — общий с дальним). */
export type LiveLayerUrls = { mask: string; plateMid: string; plateFar: string };

/** Точка кадра в долях исходной картинки: `u` — слева направо, `v` — сверху вниз, 0…1. */
export type FramePoint = { u: number; v: number };

/** Прямоугольник кадра в долях исходной картинки: левый верхний угол и размеры. */
export type FrameRect = { x: number; y: number; width: number; height: number };

/** Размер в пикселях: картинки или области экрана. */
export type PixelSize = { width: number; height: number };

/** Место под метку HUD на модуле станции. */
export type BackdropPoint = FramePoint & { slot: BackdropSlot };

/**
 * Нарисованный фон: файлы — в `SPACE_ASSETS` под тем же id (вид `PAINTING`), здесь — размер
 * исходника, кадр как в макетах и карта точек. Точки одного вида перечислены в порядке заполнения.
 */
export type SpaceBackdrop = {
  id: string;
  size: PixelSize;
  /** Видимая часть картинки на десктопе: весь кадр (`FILL`) или обрезка (`CROP` в Figma). */
  crop: FrameRect;
  points: readonly BackdropPoint[];
  /**
   * Основной тон картинки (hex): градиент-заглушка, пока она грузится, и фон отката при ошибке —
   * вместо «пустого чёрного» (9.D3).
   */
  tone: string;
  /**
   * Яркий кадр (RELAY, HELIX): справа, под панелью выбранного, виньетка темнее ещё на 10 %, чтобы
   * текст HUD держал контраст (9.D3).
   */
  bright?: boolean;
  /** Живые детали с разметкой (9.R16b): рисуются, только если у фона есть живая сцена. */
  effects?: readonly LiveEffect[];
  /**
   * Живая сцена без слоёв (9.R16c4, `vista-planet`): только детали, как в Lite, — без параллакса.
   * У фона со слоями живая сцена подразумевается.
   */
  live?: boolean;
};

/** Цвет живой детали: каналы RGB в долях 0…1. */
export type LiveTint = readonly [red: number, green: number, blue: number];

/**
 * Общее у живых деталей: глубина плана, с которым деталь едет при сдвиге (ближний 0.8, средний
 * 0.42, точка покоя 0.3; 0…1), цвет, период в секундах и фаза в долях периода.
 */
type LiveEffectBase = { depth: number; tint: LiveTint; period: number; phase: number };

/**
 * Живая деталь фона: координаты — в долях кадра исходника, размеры — в его пикселях. Челнок
 * летит из `from` в `to` через `via` за период; маяк мигает раз за период; свечение и кольцо
 * описаны центром и полуосями, эмблема — тоже (дуги делают оборот за период); искры вспыхивают в
 * `area`, `cell` — шаг сетки искр в пикселях, `density` — доля ячеек со вспышкой. Лазер — отрезок
 * `from` → `to`, блик пробегает его за период; экран, луч и лампа — прямоугольник `area` (полоса
 * экрана и мерцание луча проходят его за период, лампа раз в период темнеет с вероятностью
 * `chance`); `strength` — сила детали.
 */
export type LiveEffect =
  | (LiveEffectBase & {
      kind: typeof LiveEffectKind.SHUTTLE;
      from: FramePoint;
      via: FramePoint;
      to: FramePoint;
    })
  | (LiveEffectBase & { kind: typeof LiveEffectKind.BEACON; at: FramePoint; radius: number })
  | (LiveEffectBase & {
      kind: typeof LiveEffectKind.GLOW | typeof LiveEffectKind.RING | typeof LiveEffectKind.ROTOR;
      at: FramePoint;
      radiusX: number;
      radiusY: number;
      strength: number;
    })
  | (LiveEffectBase & {
      kind: typeof LiveEffectKind.SPARKS;
      area: FrameRect;
      cell: number;
      density: number;
    })
  | (LiveEffectBase & {
      kind: typeof LiveEffectKind.LASER;
      from: FramePoint;
      to: FramePoint;
      strength: number;
    })
  | (LiveEffectBase & {
      kind: typeof LiveEffectKind.SCREEN | typeof LiveEffectKind.BEAM;
      area: FrameRect;
      strength: number;
    })
  | (LiveEffectBase & {
      kind: typeof LiveEffectKind.FLICKER;
      area: FrameRect;
      strength: number;
      chance: number;
    });

/**
 * Как картинка лежит на экране: масштаб исходника и сдвиг его левого верхнего угла в пикселях
 * области фона. Экранная точка: `offsetX + u * width * scale`.
 */
/**
 * Подача фокуса: где в области держать точку фокуса (доли области, по умолчанию центр) и во сколько
 * раз увеличить кадр поверх cover — так у фокуса появляется запас хода по обеим осям.
 */
export type FocusFraming = { at: FramePoint; zoom: number };

export type BackdropView = { scale: number; offsetX: number; offsetY: number };

/** Точка на экране в пикселях области фона. */
export type ScreenPoint = { x: number; y: number };
