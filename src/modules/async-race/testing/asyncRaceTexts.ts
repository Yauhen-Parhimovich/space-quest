import type { ExperimentPresentation } from '@modules/lab';

import type { AsyncRacePreviewLabels } from '../components';
import type { AsyncRaceTexts } from '../model';

/** Английские тексты эксперимента для тестов и Storybook. */
export function createAsyncRaceTexts(): AsyncRaceTexts {
  return {
    fields: {
      strategy: { label: 'Strategy' },
      firstDelay: { label: 'Delay of “ap”, ms' },
      secondDelay: { label: 'Delay of “apple”, ms' },
      interval: { label: 'Typing interval, ms', hint: 'Time between the two requests' },
    },
    strategies: {
      baseline: 'Baseline: apply every response',
      'latest-wins': 'Latest wins',
      abort: 'AbortController',
    },
    fixtures: {
      'in-order': { label: 'In order', description: 'Responses arrive in the order requested.' },
      stale: { label: 'Stale response', description: 'The slow old response overwrites the new.' },
      'latest-wins': { label: 'Latest wins', description: 'The old response is discarded.' },
      abort: { label: 'Abort', description: 'The old request is cancelled before it answers.' },
    },
    issues: {
      stale: 'The screen shows results of an outdated request',
      discarded: 'Response downloaded and discarded',
    },
  };
}

export function createAsyncRacePreviewLabels(): AsyncRacePreviewLabels {
  return {
    fresh: 'Fresh: results match the input',
    stale: 'Stale: results of an outdated request',
    typed: 'Typed',
    shown: 'Results for',
    nothing: 'nothing yet',
    results: 'Search results',
    noResults: 'No results.',
    timeline: 'Requests',
    outcomes: { applied: 'applied', ignored: 'discarded', aborted: 'aborted' },
    events: 'Event log',
    time: 'Time',
    request: 'Request',
    event: 'Event',
    kinds: { sent: 'sent', applied: 'applied', ignored: 'discarded', aborted: 'aborted' },
    ms: 'ms',
  };
}

export function createAsyncRacePresentation(): ExperimentPresentation {
  return {
    title: 'Async Race Lab',
    task: 'Make the old response slower and compare the strategies.',
    story: [
      'Responses do not arrive in the order requests were sent.',
      'Latest wins ignores stale answers; AbortController also stops the network work.',
    ],
    sources: [
      {
        id: 'loader',
        label: 'searchLoader.ts',
        code: [
          'controller?.abort();',
          'const result = await fetcher(query, signal);',
          'if (requestId !== latestId) return;',
        ].join('\n'),
      },
    ],
  };
}
