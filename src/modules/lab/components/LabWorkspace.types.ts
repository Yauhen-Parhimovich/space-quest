import type {
  ExperimentDefinition,
  ExperimentPresentation,
  ExperimentSnapshot,
  LabLabels,
} from '../model';

export type LabWorkspaceProps = {
  /**
   * Воркспейс читает только контролы и fixtures: без `evaluate` (контравариантного по входу)
   * сюда подходит определение с любым конкретным типом входа.
   */
  definition: Pick<ExperimentDefinition, 'controls' | 'fixtures'>;
  snapshot: ExperimentSnapshot;
  presentation: ExperimentPresentation;
  labels: LabLabels;
};

export type LabWorkspaceEmits = {
  'control-change': [id: string, value: unknown];
  'fixture-select': [id: string];
  reset: [];
};

export type LabWorkspaceSlots = {
  /** Визуализация производного состояния; без слота колонка не выводится. */
  visual?(props: { snapshot: ExperimentSnapshot }): unknown;
};
