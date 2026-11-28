import '../stories.css';

import type { Meta, StoryObj } from '@storybook/vue3-vite';

import AppSkeleton from './AppSkeleton.vue';

const meta = {
  title: 'Components/Skeleton',
  component: AppSkeleton,
} satisfies Meta<typeof AppSkeleton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Shapes: Story = {
  render: () => ({
    components: { AppSkeleton },
    template: `
      <div class="story" aria-busy="true">
        <span class="dq-visually-hidden">Загрузка…</span>
        <div class="story__row">
          <AppSkeleton shape="circle" />
          <AppSkeleton width="220px" />
        </div>
        <AppSkeleton :lines="3" />
        <AppSkeleton shape="block" />
      </div>
    `,
  }),
};
