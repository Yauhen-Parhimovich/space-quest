import * as v from 'valibot';

import { PROGRESS_MIGRATIONS, PROGRESS_SCHEMA_VERSION } from './progress.constants.ts';
import { ProgressStateSchema, VersionedDataSchema } from './progress.schema.ts';
import type { ProgressEventType } from './progress.enums.ts';
import type { ProgressEvent, ProgressMigrations, ProgressState } from './progress.types.ts';

export function createEmptyProgress(): ProgressState {
  return { schemaVersion: PROGRESS_SCHEMA_VERSION, events: [] };
}

function toEventKey(type: ProgressEventType, id: string): string {
  return `${type}:${id}`;
}

export function checkEventRecorded(
  state: ProgressState,
  type: ProgressEventType,
  id: string,
): boolean {
  return state.events.some((event) => event.type === type && event.id === id);
}

/** Добавляет событие, если пары «тип + ID» ещё нет; иначе возвращает то же состояние. */
export function addProgressEvent(state: ProgressState, event: ProgressEvent): ProgressState {
  if (checkEventRecorded(state, event.type, event.id)) {
    return state;
  }
  return { ...state, events: [...state.events, event] };
}

/** Запоминает выбранную окраску; та же окраска — то же состояние. */
export function setShipPaint(state: ProgressState, paint: string): ProgressState {
  return state.shipPaint === paint ? state : { ...state, shipPaint: paint };
}

/** Включает и завершает быстрый маршрут; то же значение — то же состояние. */
export function setQuickRoute(state: ProgressState, active: boolean): ProgressState {
  return Boolean(state.quickRoute) === active ? state : { ...state, quickRoute: active };
}

/** Оставляет первое срабатывание каждой пары «тип + ID» (защита от правки хранилища руками). */
function toUniqueEvents(events: ProgressEvent[]): ProgressEvent[] {
  const seen = new Set<string>();
  return events.filter((event) => {
    const key = toEventKey(event.type, event.id);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

/**
 * Приводит сохранённые данные к текущей схеме: миграции по цепочке версий, затем проверка схемой.
 * Битые данные, версия из будущего или пропущенная миграция — чистый прогресс, без исключений.
 */
export function migrateProgress(
  data: unknown,
  migrations: ProgressMigrations = PROGRESS_MIGRATIONS,
  targetVersion: number = PROGRESS_SCHEMA_VERSION,
): ProgressState {
  const versioned = v.safeParse(VersionedDataSchema, data);
  if (!versioned.success || versioned.output.schemaVersion > targetVersion) {
    return createEmptyProgress();
  }
  let current: Record<string, unknown> = versioned.output;
  for (let version = versioned.output.schemaVersion; version < targetVersion; version += 1) {
    const migrate = migrations[version];
    if (migrate === undefined) {
      return createEmptyProgress();
    }
    current = { ...migrate(current), schemaVersion: version + 1 };
  }
  const state = v.safeParse(ProgressStateSchema, current);
  if (!state.success) {
    return createEmptyProgress();
  }
  return {
    ...state.output,
    schemaVersion: targetVersion,
    events: toUniqueEvents(state.output.events),
  };
}

/** Разбирает строку из хранилища; `null` (ничего не сохранено) и невалидный JSON — чистый прогресс. */
export function parseStoredProgress(
  raw: string | null,
  migrations: ProgressMigrations = PROGRESS_MIGRATIONS,
  targetVersion: number = PROGRESS_SCHEMA_VERSION,
): ProgressState {
  if (raw === null) {
    return createEmptyProgress();
  }
  try {
    const data: unknown = JSON.parse(raw);
    return migrateProgress(data, migrations, targetVersion);
  } catch {
    return createEmptyProgress();
  }
}
