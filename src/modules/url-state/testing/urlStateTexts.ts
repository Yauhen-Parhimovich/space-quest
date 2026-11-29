import type { ExperimentPresentation } from '@modules/lab';

import type { UrlStatePreviewLabels } from '../components';
import type { UrlStateTexts } from '../model';

/** Английские тексты эксперимента для тестов и Storybook. */
export function createUrlStateTexts(): UrlStateTexts {
  return {
    fields: {
      q: { label: 'Search', hint: 'Typing replaces the history entry' },
      status: { label: 'Status' },
      sort: { label: 'Sort by' },
      dir: { label: 'Direction' },
      page: { label: 'Page' },
      archived: { label: 'Show archived' },
    },
    statuses: { all: 'All', open: 'Open', done: 'Done' },
    sorts: { created: 'Created', title: 'Title', priority: 'Priority' },
    dirs: { asc: 'Ascending', desc: 'Descending' },
    fixtures: {
      default: { label: 'Default list' },
      'deep-link': { label: 'Deep link', description: 'Every parameter comes from the URL.' },
      'out-of-range': {
        label: 'Page out of range',
        description: 'The link asks for a page that does not exist.',
      },
    },
    issues: {
      pageClamped: 'The page does not exist, the last one is shown',
      roundTrip: 'The URL does not restore the same state',
    },
  };
}

export function createUrlStatePreviewLabels(): UrlStatePreviewLabels {
  return {
    address: 'Address',
    open: 'Open',
    back: 'Back',
    forward: 'Forward',
    defaultUrl: '(defaults)',
    page: 'Page',
    of: 'of',
    tasks: 'tasks',
    id: 'ID',
    title: 'Title',
    status: 'Status',
    priority: 'Priority',
    statuses: { open: 'open', done: 'done' },
    empty: 'Nothing matches.',
    problems: 'Link problems',
    kinds: { invalid: 'invalid value, default used', unknown: 'unknown key, ignored' },
    history: 'History',
  };
}

export function createUrlStatePresentation(): ExperimentPresentation {
  return {
    title: 'URL State Explorer',
    task: 'Change the sort on page 2, go back, then paste a broken link.',
    story: [
      'The URL is the source of the list state: a link restores the same screen.',
      'Each key has a decoder; a broken value falls back to its default and is reported.',
    ],
    sources: [
      {
        id: 'query',
        label: 'query.utils.ts',
        code: 'page: decodePage, // /^\\d+$/ and 1…10, otherwise default + problem',
      },
    ],
  };
}
