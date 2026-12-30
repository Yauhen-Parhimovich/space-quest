import type { RouteLocationNormalized } from 'vue-router';

import { CinematicKind, RouteName } from '../model';
import { STATION_SECTOR_ID } from '../scene';
import type { CinematicRequest } from '../model';

/** Что из адреса нужно правилу ролика: имя маршрута, параметры и полный путь. */
export type CinematicPlace = Pick<RouteLocationNormalized, 'name' | 'params' | 'fullPath'>;

/** Станция, на экране которой посетитель: обзор сектора или станция Asterion; иначе — нет. */
export function getStationId(place: CinematicPlace): string | undefined {
  if (place.name === RouteName.STATION) {
    return STATION_SECTOR_ID;
  }
  const id = place.params['id'];
  return place.name === RouteName.SECTOR && typeof id === 'string' ? id : undefined;
}

/**
 * Ролик для перехода (10.S9d): со станции на карту — отлёт, со станции на другую станцию — перелёт
 * с отправлением от текущей. Остальные переходы (с карты ролик просит сама карта, отсеки, миссии,
 * терминал) — без ролика.
 */
export function buildCinematicRequest(
  from: CinematicPlace,
  to: CinematicPlace,
): CinematicRequest | undefined {
  const originId = getStationId(from);
  if (originId === undefined) {
    return undefined;
  }
  if (to.name === RouteName.GALAXY) {
    return { kind: CinematicKind.RETURN, originId, path: to.fullPath };
  }
  const targetId = getStationId(to);
  if (targetId === undefined || targetId === originId) {
    return undefined;
  }
  return { kind: CinematicKind.FLIGHT, originId, targetId, path: to.fullPath };
}
