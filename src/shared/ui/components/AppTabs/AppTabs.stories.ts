import { shallowRef } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { useHashModel } from '@shared/ui/composables';

import AppTabs from './AppTabs.vue';

const tabs = [
  { id: 'brief', label: 'Brief' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'explore', label: 'Explore' },
];

const meta = {
  title: 'Components/Tabs',
  component: AppTabs,
  args: { tabs, label: 'Слои кейса', modelValue: 'brief' },
} satisfies Meta<typeof AppTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => ({
    components: { AppTabs },
    setup: () => ({ args, active: shallowRef('brief') }),
    template: `
      <app-tabs v-model="active" :tabs="args.tabs" :label="args.label">
        <template #default="{ activeId }">
          <p class="dq-body">Содержимое слоя «{{ activeId }}». Стрелки, Home и End переключают вкладки.</p>
        </template>
      </app-tabs>
    `,
  }),
};

/** The selection lives in `location.hash`: reload the frame with `#engineering` to deep-link. */
export const DeepLink: Story = {
  render: (args) => ({
    components: { AppTabs },
    setup: () => ({ args, active: useHashModel(['brief', 'engineering', 'explore'], 'brief') }),
    template: `
      <app-tabs v-model="active" :tabs="args.tabs" :label="args.label">
        <template #default="{ activeId }">
          <p class="dq-body">Адрес обновляется: #{{ activeId }}</p>
        </template>
      </app-tabs>
    `,
  }),
};
