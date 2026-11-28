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
      <app-footer>
        <span>Dev Quest · 2026</span>
        <template #end>
          <app-link href="#resume">Резюме</app-link>
          <app-link href="#contact">Контакты</app-link>
        </template>
      </app-footer>
    `,
  }),
};
