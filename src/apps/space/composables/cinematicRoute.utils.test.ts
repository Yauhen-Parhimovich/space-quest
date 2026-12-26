import { describe, expect, it } from 'vitest';

import { CinematicKind, RouteName } from '../model';
import { STATION_SECTOR_ID } from '../scene';
import { buildCinematicRequest, getStationId } from './cinematicRoute.utils.ts';
import type { CinematicPlace } from './cinematicRoute.utils.ts';

const forge: CinematicPlace = {
  name: RouteName.SECTOR,
  params: { id: 'forge' },
  fullPath: '/sector/forge',
};
const helix: CinematicPlace = {
  name: RouteName.SECTOR,
  params: { id: 'helix' },
  fullPath: '/sector/helix',
};
const station: CinematicPlace = { name: RouteName.STATION, params: {}, fullPath: '/station' };
const galaxy: CinematicPlace = {
  name: RouteName.GALAXY,
  params: {},
  fullPath: '/?system=forge',
};
const journal: CinematicPlace = { name: RouteName.JOURNAL, params: {}, fullPath: '/journal' };

describe('getStationId', () => {
  it('finds the station of a sector screen and of the Asterion screen', () => {
    expect(getStationId(forge)).toBe('forge');
    expect(getStationId(station)).toBe(STATION_SECTOR_ID);
  });

  it('finds no station on other screens', () => {
    expect(getStationId(galaxy)).toBeUndefined();
    expect(getStationId(journal)).toBeUndefined();
  });
});

describe('buildCinematicRequest', () => {
  it('flies back to the map from a station', () => {
    expect(buildCinematicRequest(forge, galaxy)).toEqual({
      kind: CinematicKind.RETURN,
      originId: 'forge',
      path: '/?system=forge',
    });
  });

  it('flies from one station to another', () => {
    expect(buildCinematicRequest(forge, helix)).toEqual({
      kind: CinematicKind.FLIGHT,
      originId: 'forge',
      targetId: 'helix',
      path: '/sector/helix',
    });
    expect(buildCinematicRequest(forge, station)).toMatchObject({ targetId: STATION_SECTOR_ID });
  });

  it('plays nothing away from a station or within it', () => {
    expect(buildCinematicRequest(galaxy, forge)).toBeUndefined();
    expect(buildCinematicRequest(forge, journal)).toBeUndefined();
    expect(buildCinematicRequest(forge, { ...forge, fullPath: '/sector/forge?mark=x' })).toBe(
      undefined,
    );
  });
});
