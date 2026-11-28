import type { Meta, StoryObj } from '@storybook/vue3-vite';

import AppButton from '../AppButton/AppButton.vue';
import AppEmptyState from './AppEmptyState.vue';

const meta = {
  title: 'Components/EmptyState',
  component: AppEmptyState,
  args: {
    title: 'Ничего не найдено',
    description: 'Под выбранные фильтры нет материалов. Сбросьте фильтры, чтобы увидеть все.',
  },
} satisfies Meta<typeof AppEmptyState>;

export default meta;

type Story = StoryObj<typeof meta>;

export const WithAction: Story = {
  render: (args) => ({
    components: { AppEmptyState, AppButton },
    setup: () => ({ args }),
    template: `
      <AppEmptyState v-bind="args">
        <template #icon>∅</template>
        <template #action><AppButton variant="quiet" size="sm">Сбросить фильтры</AppButton></template>
      </AppEmptyState>
    `,
  }),
};
