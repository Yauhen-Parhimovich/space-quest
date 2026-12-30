import { buildChaseSystems, getChaseLayout } from '../chase';
import { getHeading, SHIP_MAX_SPEED } from '../flight';
import { GALAXY_CORE } from '../scene';
import {
  CINEMATIC_ARRIVAL_GAP,
  CINEMATIC_ARRIVAL_SPEED,
  CINEMATIC_BLACKOUT_FROM,
  CINEMATIC_BOOST_RAMP,
  CINEMATIC_DURATIONS,
  CINEMATIC_FOV_WIDEN,
  CINEMATIC_HANDOFF_FADE,
  CINEMATIC_LITE_BOOST,
  CINEMATIC_MAP_START_ANGLE,
  CINEMATIC_PATH_STEP,
  CINEMATIC_PHASE_CUES,
  CINEMATIC_PHASES,
  CINEMATIC_REVEAL_SOFT,
  CINEMATIC_SHORT_DURATIONS,
  CINEMATIC_STATION_START_ANGLE,
  CINEMATIC_STRETCH_FROM,
  CINEMATIC_TURN_SPEED,
  RETURN_DURATIONS,
  RETURN_LEAVE_SCALE,
  RETURN_PHASES,
  RETURN_RISE_SCALE,
} from './cinematic.constants.ts';
import { CinematicPhase } from './cinematic.enums.ts';
import type { SoundCue } from '../audio';
import type { ChaseSystem } from '../chase';
import type { FlightVector } from '../flight';
import type {
  CinematicAnchor,
  CinematicFlight,
  CinematicFrame,
  CinematicMoment,
  CinematicOptions,
  CinematicReveal,
  CinematicRoute,
  CinematicStep,
  CinematicVeil,
} from './cinematic.types.ts';

/** Фазы перелёта как фазы ролика: порядок для сравнения с фазой кадра. */
const flightPhases: readonly CinematicPhase[] = CINEMATIC_PHASES;

function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

function lerp(from: number, to: number, share: number): number {
  return from + (to - from) * share;
}

/** Плавные кривые прототипа: S-образная, мягкий выход. */
function easeInOut(share: number): number {
  return share * share * (3 - 2 * share);
}

function easeOut(share: number): number {
  return 1 - (1 - share) ** 3;
}

function easeIn(share: number): number {
  return share * share;
}

/** Угол в пределах −π…π. */
function wrapAngle(angle: number): number {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

/** Единичный вектор носа: курс 0 — вверх (−y), по часовой стрелке (как в `flight`). */
function getForward(heading: number): FlightVector {
  return { x: Math.sin(heading), y: -Math.cos(heading) };
}

/** Точка карты (0…1 по обеим осям) в мире перелёта: ширина — в пропорциях карты. */
export function toCinematicWorld(point: FlightVector, aspect: number): FlightVector {
  return { x: point.x * aspect, y: point.y };
}

/** Фазы ролика: повторный перелёт короче, в 2D и Lite разгон короткий. */
export function buildTimeline(options: CinematicOptions): CinematicStep[] {
  const durations = options.short ? CINEMATIC_SHORT_DURATIONS : CINEMATIC_DURATIONS;
  return CINEMATIC_PHASES.map((phase) => {
    const duration = durations[phase];
    const isLiteBoost = options.lite && phase === CinematicPhase.BOOST;
    return { phase, duration: isLiteBoost ? Math.min(duration, CINEMATIC_LITE_BOOST) : duration };
  });
}

/** Фазы отлёта на карту: станция уходит в темноту, карта наплывает сверху (~1 с). */
export function buildReturnTimeline(): CinematicStep[] {
  return RETURN_PHASES.map((phase) => ({ phase, duration: RETURN_DURATIONS[phase] }));
}

export function getTimelineDuration(timeline: readonly CinematicStep[]): number {
  return timeline.reduce((sum, step) => sum + step.duration, 0);
}

/** Фаза в момент времени; до начала — первая, после конца — последняя целиком. */
export function getPhaseAt(timeline: readonly CinematicStep[], time: number): CinematicMoment {
  let start = 0;
  let moment: CinematicMoment = { phase: CinematicPhase.ARRIVE, progress: 1, start: 0 };
  for (const [index, step] of timeline.entries()) {
    moment = { phase: step.phase, progress: clamp((time - start) / step.duration), start };
    if (time < start + step.duration || index === timeline.length - 1) {
      return moment;
    }
    start += step.duration;
  }
  return moment;
}

/**
 * Кривая скорости 0…1 по фазам: стоим до разворота, на развороте трогаемся, разгон выходит на
 * полную, торможение мягко гасит её, на прибытии корабль подплывает к станции.
 */
export function getSpeedAt(timeline: readonly CinematicStep[], time: number): number {
  const { phase, progress } = getPhaseAt(timeline, time);
  if (phase === CinematicPhase.TURN) {
    return lerp(0, CINEMATIC_TURN_SPEED, progress);
  }
  if (phase === CinematicPhase.BOOST) {
    return lerp(CINEMATIC_TURN_SPEED, 1, easeInOut(clamp(progress / CINEMATIC_BOOST_RAMP)));
  }
  if (phase === CinematicPhase.BRAKE) {
    return lerp(1, CINEMATIC_ARRIVAL_SPEED, easeOut(progress));
  }
  return phase === CinematicPhase.ARRIVE ? CINEMATIC_ARRIVAL_SPEED : 0;
}

/** Поле зрения: на скорости шире, пыль разлетается к краям кадра. */
export function getFieldOfView(speed: number): number {
  return 1 + CINEMATIC_FOV_WIDEN * clamp(speed);
}

/** Растяжение звёзд в линии: с `CINEMATIC_STRETCH_FROM` до полной скорости, плавно. */
export function getStarStretch(speed: number): number {
  return easeInOut(clamp((speed - CINEMATIC_STRETCH_FROM) / (1 - CINEMATIC_STRETCH_FROM)));
}

/**
 * Таблица пройденного пути по времени: интеграл скорости шагом `CINEMATIC_PATH_STEP`,
 * нормированный к 1 — корабль доходит до точки остановки ровно в конце ролика.
 */
function buildPath(timeline: readonly CinematicStep[], duration: number): number[] {
  const count = Math.ceil(duration / CINEMATIC_PATH_STEP);
  const path = [0];
  let total = 0;
  for (let index = 1; index <= count; index += 1) {
    const from = (index - 1) * CINEMATIC_PATH_STEP;
    const to = Math.min(index * CINEMATIC_PATH_STEP, duration);
    total += getSpeedAt(timeline, (from + to) / 2) * (to - from);
    path.push(total);
  }
  return path.map((value) => (total > 0 ? value / total : 1));
}

/** Пройденная доля пути 0…1 в момент времени: между точками таблицы — линейно. */
function getPathShare(flight: CinematicFlight, time: number): number {
  const position = clamp(time, 0, flight.duration) / CINEMATIC_PATH_STEP;
  const index = Math.floor(position);
  const from = flight.path[index];
  const to = flight.path[index + 1];
  if (from === undefined || to === undefined) {
    return 1;
  }
  return lerp(from, to, position - index);
}

/**
 * Курс до разворота: со станции нос смотрит почти назад (корабль её покидает), с карты — на 70° в
 * сторону от цели, от центра кадра.
 */
function getStartHeading(course: number, fromStation: boolean): number {
  if (fromStation) {
    return wrapAngle(course + CINEMATIC_STATION_START_ANGLE);
  }
  const side = Math.sin(course) > 0 ? -1 : 1;
  return wrapAngle(course + CINEMATIC_MAP_START_ANGLE * side);
}

/** Курс корабля: старый до разворота, на развороте плавно ложится на цель, дальше — на цель. */
function getHeadingAt(flight: CinematicFlight, moment: CinematicMoment): number {
  const phaseIndex = flightPhases.indexOf(moment.phase);
  const turnIndex = flightPhases.indexOf(CinematicPhase.TURN);
  if (phaseIndex < turnIndex) {
    return flight.startHeading;
  }
  if (phaseIndex > turnIndex) {
    return flight.course;
  }
  const delta = wrapAngle(flight.course - flight.startHeading);
  return wrapAngle(flight.startHeading + delta * easeInOut(moment.progress));
}

/** Перелёт целиком: фазы, курс по карте и путь до точки остановки перед станцией. */
export function buildCinematicFlight(route: CinematicRoute): CinematicFlight {
  const origin = toCinematicWorld(route.origin, route.aspect);
  const target = toCinematicWorld(route.target, route.aspect);
  const delta = { x: target.x - origin.x, y: target.y - origin.y };
  const course = getHeading(delta, 0);
  const timeline = buildTimeline(route.options);
  const duration = getTimelineDuration(timeline);
  return {
    timeline,
    duration,
    course,
    startHeading: getStartHeading(course, route.fromStation),
    origin,
    travel: Math.max(0, Math.hypot(delta.x, delta.y) - CINEMATIC_ARRIVAL_GAP),
    lite: route.options.lite,
    path: buildPath(timeline, duration),
  };
}

/**
 * Пропуск ролика (клик, клавиша, Esc): время сразу переходит к началу последней фазы — станция
 * раскрывается в экран или карта наплывает; если она уже идёт, время не меняется.
 */
export function getSkipTime(timeline: readonly CinematicStep[], time: number): number {
  const last = timeline.at(-1);
  const lastStart = getTimelineDuration(timeline) - (last?.duration ?? 0);
  return Math.max(time, lastStart);
}

/**
 * Маршрут меняется, как только кадр закрыт: после старта на карте (перелёт) или после ухода
 * станции в темноту (отлёт на карту). Новый экран монтируется под слоем.
 */
export function checkRouteSwap(phase: CinematicPhase): boolean {
  return phase !== CinematicPhase.DEPART && phase !== CinematicPhase.LEAVE;
}

/** Звук, который начинается со сменой фазы (`previous` → `next`); без смены — ничего. */
export function getPhaseCue(
  previous: CinematicPhase | undefined,
  next: CinematicPhase,
): SoundCue | undefined {
  return previous === next ? undefined : CINEMATIC_PHASE_CUES[next];
}

/**
 * Кадр ролика в момент времени (с от старта): чистая функция времени, не кадров — при любом FPS
 * и после пропуска (время = длительность) корабль стоит у цели.
 */
export function getCinematicFrame(flight: CinematicFlight, time: number): CinematicFrame {
  const clamped = clamp(time, 0, flight.duration);
  const moment = getPhaseAt(flight.timeline, clamped);
  const speed = getSpeedAt(flight.timeline, clamped);
  const heading = getHeadingAt(flight, moment);
  const distance = getPathShare(flight, clamped) * flight.travel;
  const along = getForward(flight.course);
  const nose = getForward(heading);
  const velocity = speed === 0 ? { x: 0, y: 0 } : { x: nose.x * speed, y: nose.y * speed };
  return {
    ...moment,
    ship: {
      position: {
        x: flight.origin.x + along.x * distance,
        y: flight.origin.y + along.y * distance,
      },
      velocity: { x: velocity.x * SHIP_MAX_SPEED, y: velocity.y * SHIP_MAX_SPEED },
      heading,
    },
    speed,
    fieldOfView: getFieldOfView(speed),
    stretch: flight.lite ? 0 : getStarStretch(speed),
  };
}

function toVector(point: CinematicAnchor['point']): FlightVector {
  return { x: point.u, y: point.v };
}

/**
 * Перелёт к станции на картинке карты галактики: с карты — от её ядра (точка «Вы здесь»), от
 * станции `originId` (10.S9d) — от неё; `aspect` — ширина картинки к высоте. Нет станции на
 * карте — нет маршрута.
 */
export function buildMapRoute(
  anchors: readonly CinematicAnchor[],
  targetId: string,
  aspect: number,
  options: CinematicOptions,
  originId?: string,
): CinematicRoute | undefined {
  const target = anchors.find((anchor) => anchor.id === targetId);
  const origin =
    originId === undefined ? undefined : anchors.find((anchor) => anchor.id === originId);
  if (target === undefined || (originId !== undefined && origin === undefined)) {
    return undefined;
  }
  return {
    origin: toVector(origin?.point ?? GALAXY_CORE),
    target: toVector(target.point),
    aspect,
    fromStation: origin !== undefined,
    options,
  };
}

/**
 * Станции для вида `chase` в мире перелёта: те же точки карты, что у маршрута, поэтому мимо
 * пролетают станции в их настоящих положениях, а цель встаёт прямо по курсу.
 */
export function buildCinematicSystems(
  anchors: readonly CinematicAnchor[],
  aspect: number,
  getName: (id: string) => string,
): ChaseSystem[] {
  const systems = anchors.map((anchor) => ({
    id: anchor.id,
    position: toCinematicWorld(toVector(anchor.point), aspect),
  }));
  return buildChaseSystems(systems, getName);
}

/**
 * Занавес по фазам (прототип v3): на старте кадр карты темнеет и выезжают кинорамки, вход в вид с
 * корабля — из темноты, на прибытии рамки уходят, а экран станции раскрывается кругом.
 */
export function getCinematicVeil(moment: CinematicMoment): CinematicVeil {
  const { phase, progress } = moment;
  if (phase === CinematicPhase.DEPART) {
    const blackout = clamp((progress - CINEMATIC_BLACKOUT_FROM) / (1 - CINEMATIC_BLACKOUT_FROM));
    return { blackout, bars: easeInOut(progress), reveal: 0 };
  }
  if (phase === CinematicPhase.HANDOFF) {
    return { blackout: 1 - easeOut(clamp(progress * CINEMATIC_HANDOFF_FADE)), bars: 1, reveal: 0 };
  }
  if (phase === CinematicPhase.ARRIVE) {
    return { blackout: 0, bars: 1 - easeInOut(progress), reveal: easeIn(progress) };
  }
  return { blackout: 0, bars: 1, reveal: 0 };
}

/**
 * Круг раскрытия экрана станции: из точки схода кадра `chase` (там стоит станция-цель), к концу
 * прибытия — за углы экрана с запасом на мягкий край.
 */
export function getRevealCircle(width: number, height: number, reveal: number): CinematicReveal {
  const { vanish } = getChaseLayout(width, height);
  const corner = Math.max(
    Math.hypot(vanish.x, vanish.y),
    Math.hypot(width - vanish.x, vanish.y),
    Math.hypot(vanish.x, height - vanish.y),
    Math.hypot(width - vanish.x, height - vanish.y),
  );
  const radius = (reveal * corner) / CINEMATIC_REVEAL_SOFT;
  return { x: vanish.x, y: vanish.y, inner: radius * CINEMATIC_REVEAL_SOFT, radius };
}

/**
 * Занавес отлёта на карту: экран станции уходит в темноту, карта проступает из неё; кинорамок и
 * раскрытия кругом нет — отлёт короткий.
 */
export function getReturnVeil(moment: CinematicMoment): CinematicVeil {
  const { phase, progress } = moment;
  if (phase === CinematicPhase.LEAVE) {
    return { blackout: easeIn(progress), bars: 0, reveal: 0 };
  }
  if (phase === CinematicPhase.RISE) {
    return { blackout: 1 - easeOut(progress), bars: 0, reveal: 0 };
  }
  return { blackout: 0, bars: 0, reveal: 0 };
}

/**
 * Масштаб экрана под слоем на отлёте: станция уменьшается, карта наплывает сверху — камера уходит
 * вверх; вне отлёта — 1.
 */
export function getReturnScale(moment: CinematicMoment): number {
  const { phase, progress } = moment;
  if (phase === CinematicPhase.LEAVE) {
    return lerp(1, RETURN_LEAVE_SCALE, easeIn(progress));
  }
  if (phase === CinematicPhase.RISE) {
    return lerp(RETURN_RISE_SCALE, 1, easeOut(progress));
  }
  return 1;
}
