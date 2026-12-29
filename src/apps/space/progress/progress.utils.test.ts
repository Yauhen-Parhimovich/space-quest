import { describe, expect, it } from 'vitest';

import { IntroPart, ProgressEventType } from './progress.enums.ts';
import {
  addProgressEvent,
  checkEventRecorded,
  createEmptyProgress,
  migrateProgress,
  parseStoredProgress,
  setQuickRoute,
  setShipPaint,
} from './progress.utils.ts';
import type { ProgressEvent } from './progress.types.ts';

const at = '2026-11-29T10:00:00.000Z';
const visitForge: ProgressEvent = { type: ProgressEventType.SECTOR_VISIT, id: 'forge', at };

describe('addProgressEvent', () => {
  it('records a new event', () => {
    const state = addProgressEvent(createEmptyProgress(), visitForge);

    expect(state.events).toEqual([visitForge]);
    expect(checkEventRecorded(state, ProgressEventType.SECTOR_VISIT, 'forge')).toBe(true);
  });

  it('ignores a repeated type + id pair and keeps the same state', () => {
    const state = addProgressEvent(createEmptyProgress(), visitForge);

    expect(addProgressEvent(state, { ...visitForge, at: '2026-11-30T10:00:00.000Z' })).toBe(state);
  });

  it('treats the same id with another type as a different event', () => {
    const state = addProgressEvent(createEmptyProgress(), visitForge);
    const scanned = addProgressEvent(state, { ...visitForge, type: ProgressEventType.SCAN });

    expect(scanned.events).toHaveLength(2);
  });
});

describe('setShipPaint', () => {
  it('stores a new paint and keeps the same state for the same one', () => {
    const state = setShipPaint(createEmptyProgress(), 'gold');

    expect(state.shipPaint).toBe('gold');
    expect(setShipPaint(state, 'gold')).toBe(state);
  });
});

describe('setQuickRoute', () => {
  it('turns the route on and off and keeps the same state for the same value', () => {
    const empty = createEmptyProgress();
    const active = setQuickRoute(empty, true);

    expect(active.quickRoute).toBe(true);
    expect(setQuickRoute(active, true)).toBe(active);
    expect(setQuickRoute(empty, false)).toBe(empty);
    expect(setQuickRoute(active, false).quickRoute).toBe(false);
  });
});

describe('migrateProgress', () => {
  it('accepts data of the current version and drops duplicates', () => {
    const state = migrateProgress({
      schemaVersion: 3,
      events: [visitForge, visitForge],
      shipPaint: 'brass',
    });

    expect(state).toEqual({ schemaVersion: 3, events: [visitForge], shipPaint: 'brass' });
  });

  it.each([1, 2])('counts the introduction as seen for v%i progress with events', (version) => {
    const state = migrateProgress({ schemaVersion: version, events: [visitForge] });

    expect(state).toEqual({
      schemaVersion: 3,
      events: [
        visitForge,
        { type: ProgressEventType.INTRO_SEEN, id: IntroPart.CARD, at },
        { type: ProgressEventType.INTRO_SEEN, id: IntroPart.HINT, at },
      ],
    });
  });

  it('keeps the introduction ahead for v2 progress without events', () => {
    expect(migrateProgress({ schemaVersion: 2, events: [] })).toEqual(createEmptyProgress());
  });

  it('runs migrations along the version chain', () => {
    const migrations = {
      1: (data: Record<string, unknown>) => ({ ...data, visits: data['events'] }),
      2: (data: Record<string, unknown>) => ({ events: data['visits'] }),
    };

    const state = migrateProgress({ schemaVersion: 1, events: [visitForge] }, migrations, 3);

    expect(state).toEqual({ schemaVersion: 3, events: [visitForge] });
  });

  it.each([
    ['not an object', 'progress'],
    ['no version', { events: [] }],
    ['a version from the future', { schemaVersion: 4, events: [] }],
    ['an empty ship paint', { schemaVersion: 2, events: [], shipPaint: '' }],
    ['an unknown event type', { schemaVersion: 1, events: [{ ...visitForge, type: 'click' }] }],
    ['an empty event id', { schemaVersion: 1, events: [{ ...visitForge, id: '' }] }],
  ])('starts over on %s', (_label, data) => {
    expect(migrateProgress(data)).toEqual(createEmptyProgress());
  });

  it('starts over when a migration is missing', () => {
    expect(migrateProgress({ schemaVersion: 1, events: [] }, {}, 2)).toEqual(createEmptyProgress());
  });
});

describe('parseStoredProgress', () => {
  it('returns empty progress when nothing is stored or JSON is broken', () => {
    expect(parseStoredProgress(null)).toEqual(createEmptyProgress());
    expect(parseStoredProgress('{broken')).toEqual(createEmptyProgress());
  });

  it('parses stored progress', () => {
    const raw = JSON.stringify({ schemaVersion: 3, events: [visitForge] });

    expect(parseStoredProgress(raw).events).toEqual([visitForge]);
  });
});
