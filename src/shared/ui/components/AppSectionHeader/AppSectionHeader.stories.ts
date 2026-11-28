import type { Meta, StoryObj } from '@storybook/vue3-vite';

import AppLink from '../AppLink/AppLink.vue';
import AppSectionHeader from './AppSectionHeader.vue';

const meta = {
  title: 'Components/SectionHeader',
  component: AppSectionHeader,
  args: {
    eyebrow: 'Избранное',
    title: 'Избранные работы',
    lead: 'Нейтральный подзаголовок раздела, который объясняет, что внутри.',
  },
} satisfies Meta<typeof AppSectionHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const WithAction: Story = {
  render: (args) => ({
    components: { AppSectionHeader, AppLink },
    setup: () => ({ args }),
    template: `
      <AppSectionHeader v-bind="args">
        <template #action><AppLink href="#projects" accent>Все проекты →</AppLink></template>
      </AppSectionHeader>
    `,
  }),
};

export const TitleOnly: Story = {
  render: () => ({
    components: { AppSectionHeader },
    template: '<AppSectionHeader title="Только заголовок" :level="3" />',
  }),
};
