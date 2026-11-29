import type { AsyncRacePreviewLabels, AsyncRaceTexts } from '@modules/async-race';
import type { Locale } from '@modules/content';
import type { ExperimentPresentation } from '@modules/lab';

/** Тексты песочницы Async Race; типизированы контрактом модуля, как в `labContractDrift`. */
export const ASYNC_RACE_TEXTS: Readonly<Record<Locale, AsyncRaceTexts>> = {
  ru: {
    fields: {
      strategy: { label: 'Стратегия' },
      firstDelay: { label: 'Задержка «ap», мс' },
      secondDelay: { label: 'Задержка «apple», мс' },
      interval: { label: 'Интервал ввода, мс', hint: 'Время между двумя запросами' },
    },
    strategies: {
      baseline: 'Базовая: применять каждый ответ',
      'latest-wins': 'Latest wins',
      abort: 'AbortController',
    },
    fixtures: {
      'in-order': { label: 'По порядку', description: 'Ответы приходят в порядке запросов.' },
      stale: {
        label: 'Устаревший ответ',
        description: 'Медленный старый ответ перезаписывает новый.',
      },
      'latest-wins': { label: 'Latest wins', description: 'Старый ответ отбрасывается.' },
      abort: { label: 'Отмена', description: 'Старый запрос отменяется до ответа.' },
    },
    issues: {
      stale: 'На экране результаты устаревшего запроса',
      discarded: 'Ответ скачан и выброшен',
    },
  },
  en: {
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
  },
};

export const ASYNC_RACE_PREVIEW_LABELS: Readonly<Record<Locale, AsyncRacePreviewLabels>> = {
  ru: {
    fresh: 'Актуально: результаты соответствуют вводу',
    stale: 'Устарело: результаты старого запроса',
    typed: 'Введено',
    shown: 'Результаты для',
    nothing: 'пока ничего',
    results: 'Результаты поиска',
    noResults: 'Ничего не найдено.',
    timeline: 'Запросы',
    outcomes: { applied: 'применён', ignored: 'отброшен', aborted: 'отменён' },
    events: 'Журнал событий',
    time: 'Время',
    request: 'Запрос',
    event: 'Событие',
    kinds: { sent: 'отправлен', applied: 'применён', ignored: 'отброшен', aborted: 'отменён' },
    ms: 'мс',
  },
  en: {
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
  },
};

const LOADER_SOURCE = {
  id: 'loader',
  label: 'searchLoader.ts',
  code: [
    'latestId += 1;',
    'const requestId = latestId;',
    'if (strategy === RaceStrategy.ABORT) {',
    '  controller?.abort();',
    '}',
    'controller = new AbortController();',
    'const { signal } = controller;',
    'try {',
    '  const result = await fetcher(query, signal);',
    '  if (strategy !== RaceStrategy.BASELINE && requestId !== latestId) {',
    '    return;',
    '  }',
    '  onResult(query, result);',
    '} catch (error) {',
    '  if (!signal.aborted) {',
    '    throw error;',
    '  }',
    '}',
  ].join('\n'),
};

const SIMULATION_SOURCE = {
  id: 'simulation',
  label: 'race.utils.ts',
  code: [
    '// Те же правила на синтетической шкале времени — без таймеров.',
    'const outcome = simulateRace(buildRequests(input), input.strategy);',
    'const stale = outcome.shownQuery !== outcome.latestQuery;',
  ].join('\n'),
};

export const ASYNC_RACE_PRESENTATION: Readonly<Record<Locale, ExperimentPresentation>> = {
  ru: {
    title: 'Async Race Lab',
    task: 'Сделайте старый ответ медленнее нового и сравните стратегии.',
    story: [
      'Ответы приходят не в том порядке, в каком ушли запросы: поиск по мере ввода показывает это лучше всего.',
      'Latest wins отбрасывает устаревший ответ; AbortController ещё и останавливает лишнюю сетевую работу.',
    ],
    sources: [LOADER_SOURCE, SIMULATION_SOURCE],
  },
  en: {
    title: 'Async Race Lab',
    task: 'Make the old response slower than the new one and compare the strategies.',
    story: [
      'Responses do not arrive in the order requests were sent; search-as-you-type shows it best.',
      'Latest wins drops the stale response; AbortController also stops the wasted network work.',
    ],
    sources: [LOADER_SOURCE, SIMULATION_SOURCE],
  },
};
