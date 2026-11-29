import { shallowRef } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import {
  createApiAdapterPresentation,
  createApiAdapterPreviewLabels,
  createApiAdapterTexts,
} from '@modules/api-adapter/testing';
import { LabWorkspace, useExperiment, WorkspaceTab } from '@modules/lab';
import { createDemoLabels } from '@modules/lab/testing';

import { createApiAdapterExperiment } from '../experiment';
import { AdapterFixture } from '../model';
import ApiAdapterPreview from './ApiAdapterPreview.vue';

// Без `component`: превью получает вывод живой сессии внутри воркспейса лаборатории.
const meta = { title: 'Lab/API Adapter' } satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

function renderAdapter(fixtureId: AdapterFixture): NonNullable<Story['render']> {
  return () => ({
    components: { LabWorkspace, ApiAdapterPreview },
    setup() {
      const texts = createApiAdapterTexts();
      const experiment = useExperiment(createApiAdapterExperiment(texts));
      experiment.loadFixture(fixtureId);
      return {
        experiment,
        snapshot: experiment.snapshot,
        tab: shallowRef(WorkspaceTab.DEMO),
        texts,
        labels: createDemoLabels(),
        previewLabels: createApiAdapterPreviewLabels(),
        presentation: createApiAdapterPresentation(),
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
          <api-adapter-preview :output="snapshot.output" :texts="texts" :labels="previewLabels" />
        </template>
      </lab-workspace>
    `,
  });
}

/** Контракт v2: другая форма транспорта, та же доменная модель и таблица. */
export const V2: Story = { render: renderAdapter(AdapterFixture.V2) };

/** Повреждённый payload: ошибка разбора вместо отрисовки произвольного DTO. */
export const Damaged: Story = { render: renderAdapter(AdapterFixture.DAMAGED) };

/** Изменённая семантика: адаптера недостаточно, домен и UI требуют пересмотра. */
export const SemanticDrift: Story = { render: renderAdapter(AdapterFixture.SEMANTIC_DRIFT) };

/** Правка строки: чтение v2, запрос в формате v1. */
export const Edit: Story = { render: renderAdapter(AdapterFixture.EDIT) };
