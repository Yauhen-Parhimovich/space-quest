import {
  DEFAULT_LIST_STATE,
  HistoryMode,
  LIST_KEYS,
  PAGE_MAX,
  PAGE_RESET_KEYS,
  QUERY_MAX_LENGTH,
  QueryProblemKind,
  SortDir,
  SortKey,
  TaskStatus,
} from '../model';
import type { ListKey, ListState, ParsedQuery, QueryProblem } from '../model';

/** Разбор одного значения: результат или `null`, если значение не проходит тип. */
type Decoder<TValue> = (raw: string) => TValue | null;

function decodeEnum<TValue extends string>(values: Readonly<Record<string, TValue>>) {
  return function decode(raw: string): TValue | null {
    return Object.values(values).find((value) => value === raw) ?? null;
  };
}

function decodePage(raw: string): number | null {
  const page = Number(raw);
  return /^\d+$/.test(raw) && page >= 1 && page <= PAGE_MAX ? page : null;
}

function decodeFlag(raw: string): boolean | null {
  if (raw === '1' || raw === 'true') {
    return true;
  }
  return raw === '0' || raw === 'false' ? false : null;
}

function decodeText(raw: string): string | null {
  const text = raw.trim();
  return text.length <= QUERY_MAX_LENGTH ? text : null;
}

/** Декодер на каждый ключ: тип значения в URL задан явно, а не угадан. */
const decoders: { [TKey in ListKey]: Decoder<ListState[TKey]> } = {
  q: decodeText,
  status: decodeEnum(TaskStatus),
  sort: decodeEnum(SortKey),
  dir: decodeEnum(SortDir),
  page: decodePage,
  archived: decodeFlag,
};

function encodeValue(value: ListState[ListKey]): string {
  if (typeof value === 'boolean') {
    return value ? '1' : '0';
  }
  return String(value);
}

export function checkListKey(key: string): key is ListKey {
  return LIST_KEYS.some((listKey) => listKey === key);
}

/** Значение ключа из query или значение по умолчанию с записью о проблеме. */
function readValue<TKey extends ListKey>(
  params: URLSearchParams,
  key: TKey,
  problems: QueryProblem[],
): ListState[TKey] {
  const raw = params.get(key);
  if (raw === null) {
    return DEFAULT_LIST_STATE[key];
  }
  const value = decoders[key](raw);
  if (value === null) {
    problems.push({ key, raw, kind: QueryProblemKind.INVALID });
    return DEFAULT_LIST_STATE[key];
  }
  return value;
}

/**
 * Типизированный разбор query: каждый ключ — своим декодером, невалидное значение заменяется
 * значением по умолчанию, неизвестный ключ пропускается; обо всём этом — проблемы, без исключений.
 */
export function parseQuery(search: string): ParsedQuery {
  const params = new URLSearchParams(search);
  const problems: QueryProblem[] = [];
  const state: ListState = {
    q: readValue(params, 'q', problems),
    status: readValue(params, 'status', problems),
    sort: readValue(params, 'sort', problems),
    dir: readValue(params, 'dir', problems),
    page: readValue(params, 'page', problems),
    archived: readValue(params, 'archived', problems),
  };
  const unknown = [...new Set(params.keys())]
    .filter((key) => !checkListKey(key))
    .map((key) => ({ key, raw: params.get(key) ?? '', kind: QueryProblemKind.UNKNOWN }));
  return { state, problems: [...problems, ...unknown] };
}

/** Сериализация в фиксированном порядке ключей, без значений по умолчанию. */
export function serializeState(state: ListState): string {
  const params = new URLSearchParams();
  for (const key of LIST_KEYS) {
    if (state[key] !== DEFAULT_LIST_STATE[key]) {
      params.set(key, encodeValue(state[key]));
    }
  }
  const query = params.toString();
  return query === '' ? '' : `?${query}`;
}

/** Смена выборки (поиск, фильтр, сортировка) возвращает на первую страницу. */
export function applyListChange(previous: ListState, next: ListState): ListState {
  const changed = PAGE_RESET_KEYS.some((key) => previous[key] !== next[key]);
  return changed && previous.page === next.page ? { ...next, page: 1 } : next;
}

/** Ввод текста заменяет запись истории, остальные изменения добавляют новую. */
export function getHistoryMode(key: ListKey): HistoryMode {
  return key === 'q' ? HistoryMode.REPLACE : HistoryMode.PUSH;
}

export function checkSameState(left: ListState, right: ListState): boolean {
  return LIST_KEYS.every((key) => left[key] === right[key]);
}
