import { shallowRef } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { LabWorkspace, WorkspaceTab } from '@modules/lab';
import { createDemoLabels } from '@modules/lab/testing';
import {
  createUrlStatePresentation,
  createUrlStatePreviewLabels,
  createUrlStateTexts,
} from '@modules/url-state/testing';

import { useUrlStateLab } from '../composables';
import { UrlFixture } from '../model';
import UrlStatePreview from './UrlStatePreview.vue';

// Без `component`: превью получает вывод живой сессии внутри воркспейса лаборатории.
const meta = { title: 'Lab/URL State Explorer' } satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

function renderUrlState(fixtureId: UrlFixture): NonNullable<Story['render']> {
  return () => ({
    components: { LabWorkspace, UrlStatePreview },
    setup() {
      const lab = useUrlStateLab(createUrlStateTexts());
      lab.handleFixtureSelect(fixtureId);
      return {
        lab,
        experiment: lab.experiment,
        snapshot: lab.experiment.snapshot,
        history: lab.history,
        problems: lab.problems,
        tab: shallowRef(WorkspaceTab.DEMO),
        labels: createDemoLabels(),
        previewLabels: createUrlStatePreviewLabels(),
        presentation: createUrlStatePresentation(),
      };
    },
    template: `
      <lab-workspace
        v-model:tab="tab"
        :definition="experiment.definition"
        :snapshot="snapshot"
        :presentation="presentation"
        :labels="labels"
        @control-change="lab.handleControlChange"
        @fixture-select="lab.handleFixtureSelect"
        @reset="lab.handleReset"
      >
        <template #visual>
          <url-state-preview
            :output="snapshot.output"
            :history="history"
            :problems="problems"
            :labels="previewLabels"
            @back="lab.handleBack"
            @forward="lab.handleForward"
            @open-link="lab.handleOpenLink"
          />
        </template>
      </lab-workspace>
    `,
  });
}

/** Глубокая ссылка: каждый параметр списка пришёл из URL. */
export const DeepLink: Story = { render: renderUrlState(UrlFixture.DEEP_LINK) };

/** Страницы из ссылки нет — показана последняя, с предупреждением. */
export const OutOfRange: Story = { render: renderUrlState(UrlFixture.OUT_OF_RANGE) };
