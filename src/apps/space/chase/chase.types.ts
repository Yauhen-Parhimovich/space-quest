import type { FlightVector, ShipState } from '../flight';

/** Генератор случайных чисел 0…1: с зерном — одинаковое поле на снимках и в тестах. */
export type RandomSource = () => number;

/** Точка спрайта в долях его размера. */
export type SpritePoint = { u: number; v: number };

/** Сопло на картинке: центр в долях её размера и радиус в долях ширины. */
export type NozzlePoint = SpritePoint & { radius: number };

/** Точка на экране, px. */
export type ScreenPoint = { x: number; y: number };

/**
 * Частица поля перед камерой (астероид или пылинка): x вправо, y вниз, z — глубина вперёд.
 * `sprite` — номер астероида в листе, `size` — его доля, `rotation` и `spin` — поворот и скорость.
 */
export type FieldItem = {
  x: number;
  y: number;
  z: number;
  size: number;
  sprite: number;
  rotation: number;
  spin: number;
};

/** Поле вокруг корабля: астероиды и пыль. */
export type ChaseField = { rocks: FieldItem[]; dust: FieldItem[] };

/**
 * Раскладка кадра: где и каким размером стоит спрайт корабля (левый верхний угол и ширина, px),
 * точка схода перед носом и фокусное расстояние перспективы.
 */
export type ChaseLayout = {
  shipX: number;
  shipY: number;
  shipWidth: number;
  shipHeight: number;
  vanish: ScreenPoint;
  focal: number;
};

/** Камера за кораблём: крен (градусы), приближение, тяга 0…1+ и угловая скорость курса. */
export type ChaseCamera = { bank: number; zoom: number; thrust: number; turn: number };

/** Станция на карте полёта: id, позывной и высота над горизонтом в кадре (−1…1). */
export type ChaseSystem = { id: string; name: string; position: FlightVector; lift: number };

/** Станция в кадре: центр и размер спрайта (px), расстояние до корабля в долях карты. */
export type StationView = {
  id: string;
  name: string;
  distance: number;
  x: number;
  y: number;
  size: number;
};

/** Картинки слоёв; станции подгружаются по мере появления в кадре. */
export type ChaseImages = {
  ship: CanvasImageSource | undefined;
  sky: CanvasImageSource | undefined;
  asteroids: CanvasImageSource | undefined;
  station: (id: string) => CanvasImageSource | undefined;
};

/** Цвета HUD для холста: берутся из токенов темы. */
export type ChasePalette = { accent: string; select: string; text: string; font: string };

/** Всё, что нужно одному кадру. */
export type ChaseFrame = {
  width: number;
  height: number;
  ship: ShipState;
  /** Скорость 0…1 от предельной. */
  speed: number;
  systems: readonly ChaseSystem[];
  courseId: string | undefined;
  camera: ChaseCamera;
  field: ChaseField;
  images: ChaseImages;
  palette: ChasePalette;
  /** След двигателя (награда): шлейф вдвое длиннее. */
  trail: boolean;
  /** Время кадра, мс: покачивание корабля и мерцание сопел. */
  time: number;
  /** Живой кадр: покачивание, шлейф по тяге, пыль полосами. Без него — статичный кадр. */
  animated: boolean;
  /** Момент последнего скана, мс (кольцо скана от корабля). */
  scanAt: number | undefined;
  /** Поле зрения: 1 — как в свободном полёте, больше — шире (разгон киношного перелёта). */
  fieldOfView: number;
  /** Растяжение звёзд в линии 0…1 (разгон киношного перелёта); 0 — как в свободном полёте. */
  stretch: number;
};
