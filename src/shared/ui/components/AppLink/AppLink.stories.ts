import type { Meta, StoryObj } from '@storybook/vue3-vite';

import AppLink from './AppLink.vue';

const meta = {
  title: 'Components/Link',
  component: AppLink,
} satisfies Meta<typeof AppLink>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Kinds: Story = {
  args: { href: '#projects' },
  render: () => ({
    components: { AppLink },
    template: `
      <p class="dq-body">
        Посмотрите <app-link href="#projects">все проекты</app-link>,
        <app-link href="#lab" accent>лабораторию</app-link>
        или <app-link href="https://example.com">внешний источник</app-link>.
      </p>
    `,
  }),
};
