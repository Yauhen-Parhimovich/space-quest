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
          <app-skeleton shape="circle" />
          <app-skeleton width="220px" />
        </div>
        <app-skeleton :lines="3" />
        <app-skeleton shape="block" />
      </div>
    `,
  }),
};
