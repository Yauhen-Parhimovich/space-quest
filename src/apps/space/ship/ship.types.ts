import type { ChaseSystem } from '../chase';
import type { FlightSystem } from '../flight';

/** Системы свободного полёта: координаты для механики и они же с именами для камеры и радара. */
export type ShipSystems = { flight: FlightSystem[]; chase: ChaseSystem[] };

/** «Данные сканера»: карточка находки и куда из неё можно перейти. */
export type ShipReadout = {
  info: { eyebrow: string; title: string; lead: string; status?: string };
  path: string | undefined;
  professionalHref: string | undefined;
};
