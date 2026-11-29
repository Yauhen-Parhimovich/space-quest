import { shallowRef } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import {
  createDemoExperiment,
  createDemoLabels,
  createDemoPresentation,
} from '@modules/lab/testing';

import { useExperiment } from '../composables';
import { WorkspaceTab } from '../model';
import LabWorkspace from './LabWorkspace.vue';

// Без `component`: props воркспейса приходят из `useExperiment`, а не из args.
const meta = { title: 'Lab/Workspace' } satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

function renderWorkspace(fixtureId: string, tab: WorkspaceTab): NonNullable<Story['render']> {
  return () => ({
    components: { LabWorkspace },
    setup() {
      const experiment = useExperiment(createDemoExperiment());
      experiment.loadFixture(fixtureId);
      return {
        experiment,
        snapshot: experiment.snapshot,
        tab: shallowRef(tab),
        labels: createDemoLabels(),
        presentation: createDemoPresentation(),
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
        <template #visual="{ snapshot: state }">
          <p class="dq-body">Usage: <output>{{ state.output.usage }}%</output></p>
        </template>
      </lab-workspace>
    `,
  });
}

/** Живая песочница: измените ресурсы или лимит, чтобы нарушить инвариант. */
export const Default: Story = { render: renderWorkspace('valid', WorkspaceTab.DEMO) };

/** Fixture с нарушенным инвариантом: поле подсвечено, инспектор показывает проблему. */
export const Invalid: Story = { render: renderWorkspace('over-limit', WorkspaceTab.DEMO) };

export const Code: Story = { render: renderWorkspace('valid', WorkspaceTab.CODE) };
