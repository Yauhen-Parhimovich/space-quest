import { shallowRef } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { LabWorkspace, useExperiment, WorkspaceTab } from '@modules/lab';
import { createDemoLabels } from '@modules/lab/testing';
import {
  createMapperPresentation,
  createMapperPreviewLabels,
  createMapperTexts,
} from '@modules/mapper-roundtrip/testing';

import { createMapperExperiment } from '../experiment';
import { MapperFixture } from '../model';
import MapperPreview from './MapperPreview.vue';

// Без `component`: превью получает вывод живой сессии внутри воркспейса лаборатории.
const meta = { title: 'Lab/Mapper Round-trip' } satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

function renderMapper(fixtureId: MapperFixture): NonNullable<Story['render']> {
  return () => ({
    components: { LabWorkspace, MapperPreview },
    setup() {
      const experiment = useExperiment(createMapperExperiment(createMapperTexts()));
      experiment.loadFixture(fixtureId);
      return {
        experiment,
        snapshot: experiment.snapshot,
        tab: shallowRef(WorkspaceTab.DEMO),
        labels: createDemoLabels(),
        previewLabels: createMapperPreviewLabels(),
        presentation: createMapperPresentation(),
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
          <mapper-preview :output="snapshot.output" :labels="previewLabels" />
        </template>
      </lab-workspace>
    `,
  });
}

/** Канонический ответ: обе проверки проходят, DTO возвращается без изменений. */
export const Canonical: Story = { render: renderMapper(MapperFixture.CANONICAL) };

/** Нормализация: пробелы, повторы и часовой пояс приведены к канону. */
export const Messy: Story = { render: renderMapper(MapperFixture.MESSY) };

/** Наивный маппер: валюта без копеек — обратимость проходит, fixture ловит ошибку. */
export const WrongScale: Story = { render: renderMapper(MapperFixture.YEN) };
