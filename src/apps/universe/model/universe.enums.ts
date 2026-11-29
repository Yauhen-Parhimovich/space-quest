/**
 * Закрытые наборы значений приложения Universe в виде const-object enum (`erasableSyntaxOnly`
 * запрещает TypeScript `enum`).
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Имена маршрутов Universe по IA §3. */
export const RouteName = {
  GALAXY: 'galaxy',
  SECTOR: 'sector',
  MISSION: 'mission',
  STATION: 'station',
  STATION_ENGINEERING: 'station-engineering',
  STATION_CREATIVE: 'station-creative',
  TERMINAL: 'terminal',
  JOURNAL: 'journal',
  SHIP: 'ship',
  ARCHITECTURE: 'architecture',
  NOT_FOUND: 'not-found',
} as const;
export type RouteName = ValueOf<typeof RouteName>;
