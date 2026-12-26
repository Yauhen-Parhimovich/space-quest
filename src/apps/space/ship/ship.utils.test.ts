import { beforeAll, describe, expect, it } from 'vitest';

import { loadContentBundle, Locale, SectorId } from '@modules/content';
import type { ContentBundle } from '@modules/content';

import { ScanTargetKind } from '../flight';
import { SPACE_TEXTS_RU } from '../model';
import {
  buildShipReadout,
  buildShipSystems,
  getRadarSummary,
  getShipStatus,
  getShipTag,
} from './ship.utils.ts';
import type { SpaceContext } from '../model';

const texts = SPACE_TEXTS_RU;
let context: SpaceContext;

beforeAll(async () => {
  const content: ContentBundle = await loadContentBundle(Locale.RU);
  context = { locale: Locale.RU, content, texts, professionalUrl: '/' };
});

describe('buildShipSystems', () => {
  it('places every sector on the flight map with its name', () => {
    const { flight, chase } = buildShipSystems(context);
    const ids = context.content.sectors.map((sector) => sector.id);
    expect(flight.map((system) => system.id)).toEqual(ids);
    expect(chase.map((system) => system.name)).toEqual(
      context.content.sectors.map((sector) => sector.name),
    );
  });
});

describe('ship status', () => {
  it('prefers the course, then the arrival, otherwise stays empty', () => {
    expect(getShipStatus(context, SectorId.ECHO, SectorId.FORGE)).toBe('Курс на ECHO');
    expect(getShipStatus(context, undefined, SectorId.ECHO)).toBe('Корабль у системы ECHO');
    expect(getShipStatus(context, undefined, SectorId.ECHO, SectorId.FORGE)).toBe(
      'Корабль у системы ECHO',
    );
    expect(getShipStatus(context, undefined, undefined, SectorId.FORGE)).toBe(
      'Enter — стыковка с FORGE',
    );
    expect(getShipStatus(context)).toBe('');
    expect(getShipStatus(context, 'unknown')).toBe('');
  });

  it('tags the ship with the course distance or the status', () => {
    const target = { id: SectorId.ECHO, position: { x: 0.3, y: 0.4 } };
    expect(getShipTag(context, { x: 0, y: 0 }, target, '')).toBe('Курс → ECHO · 5.0 ед.');
    expect(getShipTag(context, { x: 0, y: 0 }, undefined, 'Курс на ECHO')).toBe('Курс на ECHO');
    expect(getShipTag(context, { x: 0, y: 0 }, undefined, '')).toBe(texts.ship.freeFlight);
  });

  it('sums up the radar with the status or the nearest system', () => {
    expect(getRadarSummary(context, 'Курс на ECHO', SectorId.FORGE)).toBe('Курс на ECHO');
    expect(getRadarSummary(context, '', SectorId.ECHO)).toBe(`${texts.ship.nearest} ECHO`);
    expect(getRadarSummary(context, '')).toBe('');
  });
});

describe('buildShipReadout', () => {
  it('hints before the first scan and reports deep space or nothing', () => {
    expect(buildShipReadout(context).info.title).toBe(texts.ship.scan.idleTitle);
    const deepSpace = buildShipReadout(context, { kind: ScanTargetKind.DEEP_SPACE });
    expect(deepSpace.info.title).toBe(texts.ship.scan.deepSpaceTitle);
    const none = buildShipReadout(context, { kind: ScanTargetKind.NONE });
    expect(none).toMatchObject({ path: undefined, professionalHref: undefined });
    expect(none.info.title).toBe(texts.ship.scan.emptyTitle);
  });

  it('opens every scanned system and links to Professional only where a section exists', () => {
    for (const sector of context.content.sectors) {
      const readout = buildShipReadout(context, { kind: ScanTargetKind.SYSTEM, id: sector.id });
      expect(readout.info).toMatchObject({ title: sector.name, status: texts.ship.scan.inRange });
      expect(readout.path).toBe(`/sector/${sector.id}`);
      expect(readout.professionalHref !== undefined).toBe(sector.professionalSection !== undefined);
    }
  });
});
