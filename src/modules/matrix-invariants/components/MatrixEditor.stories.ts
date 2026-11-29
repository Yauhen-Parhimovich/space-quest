import { shallowRef } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { LabWorkspace, useExperiment, WorkspaceTab } from '@modules/lab';
import { createDemoLabels } from '@modules/lab/testing';
import {
  createMatrixEditorLabels,
  createMatrixPresentation,
  createMatrixTexts,
} from '@modules/matrix-invariants/testing';

import { createMatrixExperiment } from '../experiment';
import { MatrixFixture } from '../model';
import MatrixEditor from './MatrixEditor.vue';

// Без `component`: превью получает вывод живой сессии внутри воркспейса лаборатории.
const meta = { title: 'Lab/Matrix Invariant Editor' } satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

function renderMatrix(fixtureId: MatrixFixture): NonNullable<Story['render']> {
  return () => ({
    components: { LabWorkspace, MatrixEditor },
    setup() {
      const experiment = useExperiment(createMatrixExperiment(createMatrixTexts()));
      experiment.loadFixture(fixtureId);
      return {
        experiment,
        snapshot: experiment.snapshot,
        tab: shallowRef(WorkspaceTab.DEMO),
        labels: createDemoLabels(),
        previewLabels: createMatrixEditorLabels(),
        presentation: createMatrixPresentation(),
      };
    },
    template: `
      <lab-workspace
        v-model:tab="tab"
        :definition="experiment.definition"
        :snapshot="snapshot"
        :presentation="presentation"
        :labels="labels"
        @control-change="experiment.setControl"
        @fixture-select="experiment.loadFixture"
        @reset="experiment.reset"
      >
        <template #visual>
          <matrix-editor
            :output="snapshot.output"
            :labels="previewLabels"
            @cell-change="experiment.setControl"
          />
        </template>
      </lab-workspace>
    `,
  });
}

/** Повторяющийся порог: ошибки у обеих строк. */
export const Duplicate: Story = { render: renderMatrix(MatrixFixture.DUPLICATE) };

/** Граничные значения: соседние пороги, min = max, равные веса — всё валидно. */
export const Boundary: Story = { render: renderMatrix(MatrixFixture.BOUNDARY) };
