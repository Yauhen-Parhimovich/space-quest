import { ExperimentAction, IssueSeverity, LOG_LIMIT } from '../model';
import { toControlValue } from './control.utils.ts';
import type {
  ControlDefinition,
  ExperimentDefinition,
  ExperimentFixture,
  ExperimentInput,
  ExperimentListener,
  ExperimentLogEntry,
  ExperimentSession,
  ExperimentSnapshot,
} from '../model';

/**
 * Создаёт фреймворк-независимую сессию эксперимента: состояние входа, производное состояние,
 * журнал действий и подписку. Снимки неизменяемы, поэтому UI-обёртке достаточно `shallowRef`.
 */
export function createExperimentSession<TInput extends ExperimentInput, TOutput>(
  definition: ExperimentDefinition<TInput, TOutput>,
): ExperimentSession<TInput, TOutput> {
  const listeners = new Set<ExperimentListener<TInput, TOutput>>();
  const [defaultFixture] = definition.fixtures;
  // Описания контролов без привязки к ключам `TInput`: id приходит из UI строкой.
  const controls: readonly ControlDefinition[] = definition.controls;

  function buildSnapshot(
    previous: ExperimentSnapshot<TInput, TOutput> | undefined,
    fixtureId: string,
    input: TInput,
    entry?: Omit<ExperimentLogEntry, 'revision'>,
  ): ExperimentSnapshot<TInput, TOutput> {
    const revision = previous === undefined ? 0 : previous.revision + 1;
    const { output, issues } = definition.evaluate(input);
    const log = previous?.log ?? [];
    return {
      revision,
      fixtureId,
      dirty: entry?.action === ExperimentAction.CONTROL,
      input,
      output,
      issues,
      valid: issues.every((issue) => issue.severity !== IssueSeverity.ERROR),
      log: entry === undefined ? log : [{ revision, ...entry }, ...log].slice(0, LOG_LIMIT),
    };
  }

  let snapshot = buildSnapshot(undefined, defaultFixture.id, defaultFixture.input);

  function commit(next: ExperimentSnapshot<TInput, TOutput>): void {
    snapshot = next;
    for (const listener of listeners) {
      listener(next);
    }
  }

  function applyFixture(fixture: ExperimentFixture<TInput>, action: ExperimentAction): void {
    commit(buildSnapshot(snapshot, fixture.id, fixture.input, { action, target: fixture.id }));
  }

  function setControl(id: string, value: unknown): boolean {
    const control = controls.find((item) => item.id === id);
    const normalized = control === undefined ? undefined : toControlValue(control, value);
    if (normalized === undefined || snapshot.input[id] === normalized) {
      return false;
    }
    // Значение приведено к типу контрола, а id контрола связан с ключом `TInput` того же типа.
    const input: TInput = { ...snapshot.input, [id]: normalized };
    commit(
      buildSnapshot(snapshot, snapshot.fixtureId, input, {
        action: ExperimentAction.CONTROL,
        target: id,
        value: normalized,
      }),
    );
    return true;
  }

  function loadFixture(id: string): boolean {
    const fixture = definition.fixtures.find((item) => item.id === id);
    if (fixture === undefined) {
      return false;
    }
    applyFixture(fixture, ExperimentAction.FIXTURE);
    return true;
  }

  function reset(): void {
    applyFixture(defaultFixture, ExperimentAction.RESET);
  }

  function getSnapshot(): ExperimentSnapshot<TInput, TOutput> {
    return snapshot;
  }

  function subscribe(listener: ExperimentListener<TInput, TOutput>): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  return { getSnapshot, setControl, loadFixture, reset, subscribe };
}
