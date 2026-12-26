import { SoundCue } from '../audio';
import { CinematicPhase } from './cinematic.enums.ts';
import type { FlightPhase, ReturnPhase } from './cinematic.types.ts';

/**
 * Киношный перелёт к станции (макет 10.D9, прототип `cinematic-flight` v3 утверждён автором 23.12).
 * Время — секунды, скорость — доля предельной скорости свободного полёта (0…1), расстояния — в
 * координатах мира перелёта (карта галактики в её пропорциях, высота — 1).
 */

/** Порядок фаз ролика. */
export const CINEMATIC_PHASES: readonly FlightPhase[] = [
  CinematicPhase.DEPART,
  CinematicPhase.HANDOFF,
  CinematicPhase.TURN,
  CinematicPhase.BOOST,
  CinematicPhase.BRAKE,
  CinematicPhase.ARRIVE,
];

/** Длительности фаз первого перелёта к станции (всего ~5,4 с, как в прототипе). */
export const CINEMATIC_DURATIONS: Readonly<Record<FlightPhase, number>> = {
  [CinematicPhase.DEPART]: 0.6,
  [CinematicPhase.HANDOFF]: 0.55,
  [CinematicPhase.TURN]: 1,
  [CinematicPhase.BOOST]: 1.5,
  [CinematicPhase.BRAKE]: 1,
  [CinematicPhase.ARRIVE]: 0.7,
};

/** Повторный перелёт к уже посещённой станции — короче (~2,7 с). */
export const CINEMATIC_SHORT_DURATIONS: Readonly<Record<FlightPhase, number>> = {
  [CinematicPhase.DEPART]: 0.3,
  [CinematicPhase.HANDOFF]: 0.3,
  [CinematicPhase.TURN]: 0.35,
  [CinematicPhase.BOOST]: 0.7,
  [CinematicPhase.BRAKE]: 0.6,
  [CinematicPhase.ARRIVE]: 0.45,
};

/** 2D и Lite: разгон не дольше этого — короткий вариант без растяжения звёзд. */
export const CINEMATIC_LITE_BOOST = 0.8;

/** Скорость к концу разворота (корабль трогается на курс) и на прибытии (подплывает к станции). */
export const CINEMATIC_TURN_SPEED = 0.18;
export const CINEMATIC_ARRIVAL_SPEED = 0.04;

/** Разгон выходит на полную скорость за эту долю фазы, дальше — крейсерский ход. */
export const CINEMATIC_BOOST_RAMP = 1 / 1.6;

/**
 * Корабль останавливается перед станцией на этом расстоянии: она встаёт прямо по курсу во весь
 * кадр (чуть дальше `STATION_NEAR_DISTANCE` вида `chase`, иначе станция «проваливается» за камеру).
 */
export const CINEMATIC_ARRIVAL_GAP = 0.0525;

/**
 * Курс до разворота: с карты нос смотрит на 70° в сторону от цели, со станции — почти назад
 * (корабль её покидает). Разворот на курс — фаза `turn`.
 */
export const CINEMATIC_MAP_START_ANGLE = (70 * Math.PI) / 180;
export const CINEMATIC_STATION_START_ANGLE = Math.PI * 0.55;

/** Шаг таблицы пути: путь считается по времени заранее, кадр от FPS не зависит. */
export const CINEMATIC_PATH_STEP = 1 / 240;

/** Поле зрения на полной скорости шире на эту долю: пыль и астероиды разлетаются к краям. */
export const CINEMATIC_FOV_WIDEN = 0.2;

/** Звёзды тянутся в линии со скорости выше этой доли; на полной скорости — растяжение 1. */
export const CINEMATIC_STRETCH_FROM = 0.35;

/** Старт на карте: затемнение начинается с этой доли фазы и к её концу закрывает кадр. */
export const CINEMATIC_BLACKOUT_FROM = 0.55;

/** Вход в вид с корабля: затемнение уходит быстрее фазы — к её 1/1,4. */
export const CINEMATIC_HANDOFF_FADE = 1.4;

/**
 * Прибытие: экран станции проступает кругом из точки схода — станция в кадре раскрывается в фон
 * экрана. Внутренний край круга — эта доля радиуса, дальше — мягкий переход к кадру полёта.
 */
export const CINEMATIC_REVEAL_SOFT = 0.6;

/**
 * Звук фаз (если звук включён): старт перелёта, гул тяги на разгоне и торможение перед станцией;
 * отлёт на карту — короткий взлёт.
 */
export const CINEMATIC_PHASE_CUES: Readonly<Partial<Record<CinematicPhase, SoundCue>>> = {
  [CinematicPhase.DEPART]: SoundCue.FLIGHT_START,
  [CinematicPhase.LEAVE]: SoundCue.FLIGHT_START,
  [CinematicPhase.BOOST]: SoundCue.THRUST,
  [CinematicPhase.BRAKE]: SoundCue.BRAKE,
};

/**
 * Отлёт на карту (10.D9: «станция уменьшается, камера уходит вверх в карту», ~1 с): экран станции
 * уменьшается в темноту, затем карта наплывает из темноты сверху — до своего размера.
 */
export const RETURN_PHASES: readonly ReturnPhase[] = [CinematicPhase.LEAVE, CinematicPhase.RISE];

export const RETURN_DURATIONS: Readonly<Record<ReturnPhase, number>> = {
  [CinematicPhase.LEAVE]: 0.45,
  [CinematicPhase.RISE]: 0.55,
};

/** Масштаб экрана станции к концу ухода и карты в начале наплыва. */
export const RETURN_LEAVE_SCALE = 0.6;
export const RETURN_RISE_SCALE = 1.35;
