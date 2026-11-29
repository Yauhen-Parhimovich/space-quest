import { shallowRef } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import {
  createContractDriftPresentation,
  createContractDriftPreviewLabels,
  createContractDriftTexts,
} from '@modules/contract-drift/testing';
import { LabWorkspace, useExperiment, WorkspaceTab } from '@modules/lab';
import { createDemoLabels } from '@modules/lab/testing';

import { createContractDriftExperiment } from '../experiment';
import { DriftFixture } from '../model';
import ContractDriftPreview from './ContractDriftPreview.vue';

// Без `component`: превью получает вывод живой сессии внутри воркспейса лаборатории.
const meta = { title: 'Lab/Contract Drift' } satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

function renderDrift(fixtureId: DriftFixture): NonNullable<Story['render']> {
  return () => ({
    components: { LabWorkspace, ContractDriftPreview },
    setup() {
      const experiment = useExperiment(createContractDriftExperiment(createContractDriftTexts()));
      experiment.loadFixture(fixtureId);
      return {
        experiment,
        snapshot: experiment.snapshot,
        tab: shallowRef(WorkspaceTab.DEMO),
        labels: createDemoLabels(),
        previewLabels: createContractDriftPreviewLabels(),
        presentation: createContractDriftPresentation(),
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
          <contract-drift-preview :output="snapshot.output" :labels="previewLabels" />
        </template>
      </lab-workspace>
    `,
  });
}

/** Валидный ответ: карточка целиком, нарушений нет. */
export const Valid: Story = { render: renderDrift(DriftFixture.VALID) };

/** Блокирующий режим: сменился тип поля — карточка не строится. */
export const Blocked: Story = { render: renderDrift(DriftFixture.BLOCKED) };

/** Диагностический режим: новое значение enum — карточка с заглушкой и отчёт. */
export const Diagnostic: Story = { render: renderDrift(DriftFixture.DIAGNOSTIC) };
