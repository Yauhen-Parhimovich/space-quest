import { describe, expect, it } from 'vitest';

import { RaceEventKind, RaceStrategy } from '../model';
import { buildRequests, searchCatalog, simulateRace } from './race.utils.ts';
import type { AsyncRaceInput } from '../model';

const race: AsyncRaceInput = {
  strategy: RaceStrategy.BASELINE,
  firstDelay: 1200,
  secondDelay: 400,
  interval: 300,
};

function run(strategy: RaceStrategy, input: Partial<AsyncRaceInput> = {}) {
  return simulateRace(buildRequests({ ...race, ...input }), strategy);
}

function getTimeline(strategy: RaceStrategy, input: Partial<AsyncRaceInput> = {}) {
  return run(strategy, input).events.map(({ time, requestId, kind }) => [time, requestId, kind]);
}

describe('buildRequests', () => {
  it('sends the prefix first and the whole word after the typing interval', () => {
    expect(buildRequests(race)).toEqual([
      { id: 1, query: 'ap', sentAt: 0, delay: 1200 },
      { id: 2, query: 'apple', sentAt: 300, delay: 400 },
    ]);
  });
});

describe('simulateRace', () => {
  it('shows a stale response in the baseline when the old request is slower', () => {
    expect(getTimeline(RaceStrategy.BASELINE)).toEqual([
      [0, 1, RaceEventKind.SENT],
      [300, 2, RaceEventKind.SENT],
      [700, 2, RaceEventKind.APPLIED],
      [1200, 1, RaceEventKind.APPLIED],
    ]);
    expect(run(RaceStrategy.BASELINE)).toMatchObject({
      shownQuery: 'ap',
      latestQuery: 'apple',
      stale: true,
      duration: 1200,
    });
  });

  it('keeps the baseline fresh when responses arrive in order', () => {
    const outcome = run(RaceStrategy.BASELINE, { firstDelay: 200 });
    expect(outcome.shownQuery).toBe('apple');
    expect(outcome.stale).toBe(false);
  });

  it('discards the outdated response with latest wins', () => {
    expect(getTimeline(RaceStrategy.LATEST_WINS)).toEqual([
      [0, 1, RaceEventKind.SENT],
      [300, 2, RaceEventKind.SENT],
      [700, 2, RaceEventKind.APPLIED],
      [1200, 1, RaceEventKind.IGNORED],
    ]);
    expect(run(RaceStrategy.LATEST_WINS).stale).toBe(false);
  });

  it('aborts the previous request as soon as a new one starts', () => {
    expect(getTimeline(RaceStrategy.ABORT)).toEqual([
      [0, 1, RaceEventKind.SENT],
      [300, 2, RaceEventKind.SENT],
      [300, 1, RaceEventKind.ABORTED],
      [700, 2, RaceEventKind.APPLIED],
    ]);
    expect(run(RaceStrategy.ABORT)).toMatchObject({ shownQuery: 'apple', duration: 700 });
  });

  it('does not supersede a response that arrives exactly when the next request is sent', () => {
    const tracks = run(RaceStrategy.ABORT, { firstDelay: 300 }).tracks;
    expect(tracks.map(({ outcome }) => outcome)).toEqual([
      RaceEventKind.APPLIED,
      RaceEventKind.APPLIED,
    ]);
  });

  it('describes each request as a lane from sending to its end', () => {
    expect(run(RaceStrategy.ABORT).tracks).toEqual([
      { requestId: 1, query: 'ap', start: 0, end: 300, outcome: RaceEventKind.ABORTED },
      { requestId: 2, query: 'apple', start: 300, end: 700, outcome: RaceEventKind.APPLIED },
    ]);
  });

  it('shows nothing before the first response', () => {
    expect(simulateRace([], RaceStrategy.BASELINE)).toMatchObject({
      shownQuery: null,
      stale: false,
      duration: 0,
    });
  });
});

describe('searchCatalog', () => {
  it('finds words by prefix', () => {
    expect(searchCatalog('apple')).toEqual(['apple', 'apple pie', 'applet']);
    expect(searchCatalog(null)).toEqual([]);
  });
});
