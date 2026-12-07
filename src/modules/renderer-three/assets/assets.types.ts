import type { AssetKind, AssetLicense, AssetTier, BackdropSlot } from './assets.enums.ts';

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
  /** Страница первоисточника, где указана лицензия; у арта проекта — чем и когда сделан. */
  source: string;
  license: AssetLicense;
};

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
};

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
