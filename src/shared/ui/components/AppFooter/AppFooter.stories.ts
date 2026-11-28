import type { Meta, StoryObj } from '@storybook/vue3-vite';

import AppLink from '../AppLink/AppLink.vue';
import AppFooter from './AppFooter.vue';

const meta = {
  title: 'Components/Footer',
  component: AppFooter,
} satisfies Meta<typeof AppFooter>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => ({
    components: { AppFooter, AppLink },
    template: `
      <AppFooter>
        <span>Dev Quest · 2026</span>
        <template #end>
          <AppLink href="#resume">Резюме</AppLink>
          <AppLink href="#contact">Контакты</AppLink>
        </template>
      </AppFooter>
    `,
  }),
};
