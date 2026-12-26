import type { FlightVector, ShipState } from '../flight';
import type { CinematicPhase } from './cinematic.enums.ts';

/** Фазы перелёта к станции и фазы отлёта на карту. */
export type FlightPhase = Exclude<
  CinematicPhase,
  typeof CinematicPhase.LEAVE | typeof CinematicPhase.RISE
>;
export type ReturnPhase = typeof CinematicPhase.LEAVE | typeof CinematicPhase.RISE;

/** Фаза ролика и её длительность, с. */
export type CinematicStep = { phase: CinematicPhase; duration: number };

/** Вариант ролика: повторный (короче) и 2D/Lite (короткий разгон без растяжения звёзд). */
export type CinematicOptions = { short: boolean; lite: boolean };

/** Где ролик в момент времени: фаза, доля её прохождения 0…1 и начало фазы, с. */
export type CinematicMoment = { phase: CinematicPhase; progress: number; start: number };

/**
 * Маршрут перелёта: точки отправления и цели — в нормализованных координатах карты галактики
 * (0…1 по обеим осям), `aspect` — ширина карты к высоте: курс считается в её пропорциях, чтобы
 * направление полёта совпало с картой. `fromStation` — отлёт от станции, иначе — с карты.
 */
export type CinematicRoute = {
  origin: FlightVector;
  target: FlightVector;
  aspect: number;
  fromStation: boolean;
  options: CinematicOptions;
};

/**
 * Перелёт, посчитанный заранее: фазы, длительность, курс на цель и курс до разворота, отправление
 * в координатах мира, длина пути и таблица пройденной доли пути по времени (шаг
 * `CINEMATIC_PATH_STEP`).
 */
export type CinematicFlight = {
  timeline: readonly CinematicStep[];
  duration: number;
  course: number;
  startHeading: number;
  origin: FlightVector;
  travel: number;
  lite: boolean;
  path: readonly number[];
};

/**
 * Кадр ролика для `ShipChaseView`: фаза, корабль в мире перелёта, скорость 0…1, поле зрения
 * (1 — как в свободном полёте, больше — шире) и растяжение звёзд 0…1.
 */
export type CinematicFrame = CinematicMoment & {
  ship: ShipState;
  speed: number;
  fieldOfView: number;
  stretch: number;
};

/** Станция на карте галактики: точка в долях кадра карты (0…1 по обеим осям). */
export type CinematicAnchor = { id: string; point: { u: number; v: number } };

/**
 * Занавес ролика: затемнение 0…1, кинорамки 0…1 (доля их высоты) и раскрытие экрана станции
 * 0…1 (доля радиуса круга, который его открывает).
 */
export type CinematicVeil = { blackout: number; bars: number; reveal: number };

/** Круг раскрытия на экране: центр, радиус и внутренний радиус до мягкого края, px. */
export type CinematicReveal = { x: number; y: number; inner: number; radius: number };
