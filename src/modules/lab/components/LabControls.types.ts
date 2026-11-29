import type { ControlDefinition, ExperimentInput } from '../model';

export type LabControlsProps = {
  controls: readonly ControlDefinition[];
  input: ExperimentInput;
  /** Подпись группы контролов. */
  legend: string;
  /** Id контролов с проблемами уровня `error` — получают `aria-invalid`. */
  invalidIds?: readonly string[];
};

export type LabControlsEmits = { change: [id: string, value: unknown] };
