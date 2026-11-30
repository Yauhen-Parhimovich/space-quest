import type { Locale } from '@modules/content';
import type { ExperimentPresentation } from '@modules/lab';
import type { UrlStatePreviewLabels, UrlStateTexts } from '@modules/url-state';

/** Тексты песочницы URL State Explorer; типизированы контрактом модуля. */
export const URL_STATE_TEXTS: Readonly<Record<Locale, UrlStateTexts>> = {
  ru: {
    fields: {
      q: { label: 'Поиск', hint: 'Ввод заменяет запись истории' },
      status: { label: 'Статус' },
      sort: { label: 'Сортировка' },
      dir: { label: 'Направление' },
      page: { label: 'Страница' },
      archived: { label: 'Показывать архив' },
    },
    statuses: { all: 'Все', open: 'Открытые', done: 'Готовые' },
    sorts: { created: 'Дата создания', title: 'Название', priority: 'Приоритет' },
    dirs: { asc: 'По возрастанию', desc: 'По убыванию' },
    fixtures: {
      default: { label: 'Список по умолчанию' },
      'deep-link': { label: 'Глубокая ссылка', description: 'Каждый параметр пришёл из URL.' },
      'out-of-range': {
        label: 'Страница вне диапазона',
        description: 'Ссылка просит страницу, которой нет.',
      },
    },
    issues: {
      pageClamped: 'Такой страницы нет, показана последняя',
      roundTrip: 'URL не восстанавливает то же состояние',
    },
  },
  en: {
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
  },
};

export const URL_STATE_PREVIEW_LABELS: Readonly<Record<Locale, UrlStatePreviewLabels>> = {
  ru: {
    address: 'Адрес',
    open: 'Открыть',
    back: 'Назад',
    forward: 'Вперёд',
    defaultUrl: '(по умолчанию)',
    page: 'Стр.',
    of: 'из',
    tasks: 'задач',
    id: 'ID',
    title: 'Название',
    status: 'Статус',
    priority: 'Приоритет',
    statuses: { open: 'открыта', done: 'готова' },
    empty: 'Ничего не найдено.',
    problems: 'Проблемы ссылки',
    kinds: {
      invalid: 'неверное значение, взято по умолчанию',
      unknown: 'неизвестный ключ, пропущен',
    },
    history: 'История',
  },
  en: {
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
  },
};

const QUERY_SOURCE = {
  id: 'query',
  label: 'query.utils.ts',
  code: [
    '// Декодер на каждый ключ: тип значения в URL задан явно, а не угадан.',
    'const decoders: { [TKey in ListKey]: Decoder<ListState[TKey]> } = {',
    '  q: decodeText,',
    '  status: decodeEnum(TaskStatus),',
    '  sort: decodeEnum(SortKey),',
    '  dir: decodeEnum(SortDir),',
    '  page: decodePage, // /^\\d+$/ и 1…10',
    "  archived: decodeFlag, // '1' | '0' | 'true' | 'false'",
    '};',
    '',
    '// Смена выборки возвращает на первую страницу.',
    'export function applyListChange(previous: ListState, next: ListState): ListState {',
    '  const changed = PAGE_RESET_KEYS.some((key) => previous[key] !== next[key]);',
    '  return changed && previous.page === next.page ? { ...next, page: 1 } : next;',
    '}',
  ].join('\n'),
};

const HISTORY_SOURCE = {
  id: 'history',
  label: 'useUrlStateLab.ts',
  code: [
    '// Ввод текста — replaceState, остальное — pushState.',
    'history.value =',
    '  mode === HistoryMode.PUSH ? pushEntry(history.value, url) : replaceEntry(history.value, url);',
    '',
    '// Назад: разбор записи обратно в состояние, без новой записи.',
    'const parsed = parseQuery(getCurrentEntry(next));',
    'applyState(parsed.state);',
  ].join('\n'),
};

export const URL_STATE_PRESENTATION: Readonly<Record<Locale, ExperimentPresentation>> = {
  ru: {
    title: 'URL State Explorer',
    task: 'Смените сортировку на второй странице, вернитесь назад, затем вставьте битую ссылку.',
    story: [
      'URL — источник состояния списка: ссылка восстанавливает тот же экран.',
      'У каждого ключа свой декодер; битое значение заменяется значением по умолчанию и попадает в отчёт.',
    ],
    sources: [QUERY_SOURCE, HISTORY_SOURCE],
  },
  en: {
    title: 'URL State Explorer',
    task: 'Change the sort on page 2, go back, then paste a broken link.',
    story: [
      'The URL is the source of the list state: a link restores the same screen.',
      'Each key has a decoder; a broken value falls back to its default and is reported.',
    ],
    sources: [QUERY_SOURCE, HISTORY_SOURCE],
  },
};
