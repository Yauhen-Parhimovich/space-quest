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
        Посмотрите <AppLink href="#projects">все проекты</AppLink>,
        <AppLink href="#lab" accent>лабораторию</AppLink>
        или <AppLink href="https://example.com">внешний источник</AppLink>.
      </p>
    `,
  }),
};
