import { shallowRef } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import {
  createAsyncRacePresentation,
  createAsyncRacePreviewLabels,
  createAsyncRaceTexts,
} from '@modules/async-race/testing';
import { LabWorkspace, useExperiment, WorkspaceTab } from '@modules/lab';
import { createDemoLabels } from '@modules/lab/testing';

import { createAsyncRaceExperiment } from '../experiment';
import { RaceFixture } from '../model';
import AsyncRacePreview from './AsyncRacePreview.vue';

// Без `component`: превью получает вывод живой сессии внутри воркспейса лаборатории.
const meta = { title: 'Lab/Async Race' } satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

function renderRace(fixtureId: RaceFixture): NonNullable<Story['render']> {
  return () => ({
    components: { LabWorkspace, AsyncRacePreview },
    setup() {
      const experiment = useExperiment(createAsyncRaceExperiment(createAsyncRaceTexts()));
      experiment.loadFixture(fixtureId);
      return {
        experiment,
        snapshot: experiment.snapshot,
        tab: shallowRef(WorkspaceTab.DEMO),
        labels: createDemoLabels(),
        previewLabels: createAsyncRacePreviewLabels(),
        presentation: createAsyncRacePresentation(),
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
          <async-race-preview :output="snapshot.output" :labels="previewLabels" />
        </template>
      </lab-workspace>
    `,
  });
}

/** Базовый вариант: медленный старый ответ перезаписывает свежий. */
export const Stale: Story = { render: renderRace(RaceFixture.STALE) };

/** Latest wins: старый ответ скачан, но отброшен. */
export const LatestWins: Story = { render: renderRace(RaceFixture.LATEST_WINS) };

/** AbortController: старый запрос отменён до ответа. */
export const Abort: Story = { render: renderRace(RaceFixture.ABORT) };
