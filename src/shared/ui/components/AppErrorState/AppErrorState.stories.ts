import type { Meta, StoryObj } from '@storybook/vue3-vite';

import AppErrorState from './AppErrorState.vue';

const meta = {
  title: 'Components/ErrorState',
  component: AppErrorState,
  args: { description: 'Не удалось загрузить данные эксперимента.', retryable: true },
} satisfies Meta<typeof AppErrorState>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Retryable: Story = {};

export const Static: Story = {
  render: () => ({
    components: { AppErrorState },
    template: '<app-error-state title="Раздел временно недоступен" />',
  }),
};
