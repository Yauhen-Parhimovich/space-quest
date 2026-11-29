import { shallowRef } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import {
  createWidgetPresentation,
  createWidgetPreviewLabels,
  createWidgetTexts,
} from '@modules/framework-agnostic/testing';
import { LabWorkspace, useExperiment, WorkspaceTab } from '@modules/lab';
import { createDemoLabels } from '@modules/lab/testing';

import { createWidgetExperiment } from '../experiment';
import { WidgetFixture } from '../model';
import WidgetPreview from './WidgetPreview.vue';

// Без `component`: превью получает вывод живой сессии внутри воркспейса лаборатории.
const meta = { title: 'Lab/Framework-agnostic UI' } satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

function renderWidget(fixtureId: WidgetFixture): NonNullable<Story['render']> {
  return () => ({
    components: { LabWorkspace, WidgetPreview },
    setup() {
      const experiment = useExperiment(createWidgetExperiment(createWidgetTexts()));
      experiment.loadFixture(fixtureId);
      return {
        experiment,
        snapshot: experiment.snapshot,
        tab: shallowRef(WorkspaceTab.DEMO),
        labels: createDemoLabels(),
        previewLabels: createWidgetPreviewLabels(),
        presentation: createWidgetPresentation(),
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
          <widget-preview :output="snapshot.output" :labels="previewLabels" />
        </template>
      </lab-workspace>
    `,
  });
}

/** Очистка в `disconnectedCallback`: по подписке на живой виджет. */
export const Clean: Story = { render: renderWidget(WidgetFixture.CLEAN) };

/** Без очистки: каждый цикл Vue-хоста оставляет обработчик `resize`. */
export const Leak: Story = { render: renderWidget(WidgetFixture.LEAK) };
