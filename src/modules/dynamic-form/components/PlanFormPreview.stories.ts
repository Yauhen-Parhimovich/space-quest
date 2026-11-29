import { shallowRef } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import {
  createPlanFormPresentation,
  createPlanFormPreviewLabels,
  createPlanFormTexts,
} from '@modules/dynamic-form/testing';
import { LabWorkspace, useExperiment, WorkspaceTab } from '@modules/lab';
import { createDemoLabels } from '@modules/lab/testing';

import { createPlanFormExperiment } from '../experiment';
import { PlanFixture } from '../model';
import PlanFormPreview from './PlanFormPreview.vue';

// Без `component`: превью получает вывод живой сессии внутри воркспейса лаборатории.
const meta = { title: 'Lab/Dynamic Form' } satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

function renderForm(fixtureId: PlanFixture): NonNullable<Story['render']> {
  return () => ({
    components: { LabWorkspace, PlanFormPreview },
    setup() {
      const texts = createPlanFormTexts();
      const experiment = useExperiment(createPlanFormExperiment(texts));
      experiment.loadFixture(fixtureId);
      return {
        experiment,
        snapshot: experiment.snapshot,
        tab: shallowRef(WorkspaceTab.DEMO),
        texts,
        labels: createDemoLabels(),
        previewLabels: createPlanFormPreviewLabels(),
        presentation: createPlanFormPresentation(),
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
          <plan-form-preview :output="snapshot.output" :texts="texts" :labels="previewLabels" />
        </template>
      </lab-workspace>
    `,
  });
}

/** Создание: превысьте лимит ресурсов, чтобы увидеть ошибку и блокировку перехода. */
export const Create: Story = { render: renderForm(PlanFixture.CREATE) };

/** Копия активной записи: новый черновик с суффиксом в имени, готов к сохранению. */
export const Copy: Story = { render: renderForm(PlanFixture.COPY_ACTIVE) };

/** Нарушены лимиты: переход к обзору заблокирован на шаге «Лимиты». */
export const OverLimit: Story = { render: renderForm(PlanFixture.OVER_LIMIT) };
