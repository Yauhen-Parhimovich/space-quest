import type { HistoryState } from '../model';

export function createHistory(url: string): HistoryState {
  return { entries: [url], index: 0 };
}

export function getCurrentEntry(history: HistoryState): string {
  return history.entries[history.index] ?? '';
}

/** Новая запись отрезает «будущее», как `history.pushState`; повтор текущей ссылки — не запись. */
export function pushEntry(history: HistoryState, url: string): HistoryState {
  if (getCurrentEntry(history) === url) {
    return history;
  }
  const entries = [...history.entries.slice(0, history.index + 1), url];
  return { entries, index: entries.length - 1 };
}

/** Замена текущей записи, как `history.replaceState`. */
export function replaceEntry(history: HistoryState, url: string): HistoryState {
  const entries = history.entries.map((entry, index) => (index === history.index ? url : entry));
  return { entries, index: history.index };
}

export function goBack(history: HistoryState): HistoryState {
  return { ...history, index: Math.max(0, history.index - 1) };
}

export function goForward(history: HistoryState): HistoryState {
  return { ...history, index: Math.min(history.entries.length - 1, history.index + 1) };
}
