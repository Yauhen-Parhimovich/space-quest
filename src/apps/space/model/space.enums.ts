/**
 * Закрытые наборы значений приложения Space в виде const-object enum (`erasableSyntaxOnly`
 * запрещает TypeScript `enum`).
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Имена маршрутов Space по IA §3. */
export const RouteName = {
  GALAXY: 'galaxy',
  SECTOR: 'sector',
  MISSION: 'mission',
  STATION: 'station',
  STATION_ENGINEERING: 'station-engineering',
  STATION_CREATIVE: 'station-creative',
  STATION_LAB: 'station-lab',
  TERMINAL: 'terminal',
  JOURNAL: 'journal',
  SUMMARY: 'summary',
  SHIP: 'ship',
  ARCHITECTURE: 'architecture',
  NOT_FOUND: 'not-found',
} as const;
export type RouteName = ValueOf<typeof RouteName>;

/**
 * Вид киношного ролика (10.S9): перелёт к станции (с карты или от другой станции) и короткий
 * отлёт со станции обратно на карту.
 */
export const CinematicKind = {
  FLIGHT: 'flight',
  RETURN: 'return',
} as const;
export type CinematicKind = ValueOf<typeof CinematicKind>;
