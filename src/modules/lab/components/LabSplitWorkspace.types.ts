import type {
  LabWorkspaceEmits,
  LabWorkspaceProps,
  LabWorkspaceSlots,
} from './LabWorkspace.types.ts';

/** Раскладка `split` принимает то же, что и воркспейс: он передаёт ей всё как есть. */
export type LabSplitWorkspaceProps = LabWorkspaceProps;

export type LabSplitWorkspaceEmits = LabWorkspaceEmits;

export type LabSplitWorkspaceSlots = LabWorkspaceSlots;

/** Пресет (fixture) чипом: выбранный нажат. */
export type FixtureChip = {
  id: string;
  label: string;
  description: string | undefined;
  pressed: boolean;
};
