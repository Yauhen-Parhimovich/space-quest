import '../stories.css';

import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { IconName } from '@shared/ui/model';

import AppIcon from './AppIcon.vue';

const meta = {
  title: 'Components/Icon',
  component: AppIcon,
  args: { name: IconName.PROJECTS, size: 24 },
} satisfies Meta<typeof AppIcon>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Library: Story = {
  render: () => ({
    components: { AppIcon },
    setup: () => ({ names: Object.values(IconName) }),
    template: `
      <ul class="story__icons">
        <li v-for="name in names" :key="name" class="story__icon">
          <app-icon :name="name" :size="28" />
          <span class="dq-caption">{{ name }}</span>
        </li>
      </ul>
    `,
  }),
};

export const Sizes: Story = {
  render: (args) => ({
    components: { AppIcon },
    setup: () => ({ args, sizes: [18, 20, 24, 28] }),
    template: `
      <div class="story__icons">
        <app-icon v-for="size in sizes" :key="size" :name="args.name" :size="size" />
      </div>
    `,
  }),
};
