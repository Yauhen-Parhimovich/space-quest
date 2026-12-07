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
  SHIP: 'ship',
  ARCHITECTURE: 'architecture',
  NOT_FOUND: 'not-found',
} as const;
export type RouteName = ValueOf<typeof RouteName>;

/** Фильтр экспериментов отсека (макет 55:1219): все, с песочницей, запланированные. */
export const BayFilter = {
  ALL: 'all',
  SANDBOX: 'sandbox',
  PLANNED: 'planned',
} as const;
export type BayFilter = ValueOf<typeof BayFilter>;
