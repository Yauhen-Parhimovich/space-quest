import '../stories.css';

import type { Meta, StoryObj } from '@storybook/vue3-vite';

import AppButton from '../AppButton/AppButton.vue';
import AppTooltip from './AppTooltip.vue';

const meta = {
  title: 'Components/Tooltip',
  component: AppTooltip,
  args: { text: 'Подсказка появляется при наведении и фокусе' },
} satisfies Meta<typeof AppTooltip>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => ({
    components: { AppTooltip, AppButton },
    setup: () => ({ args }),
    template: `
      <div class="story__row story__tooltip-space">
        <AppTooltip v-bind="args">
          <template #default="{ describedBy }">
            <AppButton variant="quiet" :aria-describedby="describedBy">Наведите</AppButton>
          </template>
        </AppTooltip>
        <AppTooltip text="Снизу" placement="bottom">
          <template #default="{ describedBy }">
            <AppButton variant="quiet" :aria-describedby="describedBy">Bottom</AppButton>
          </template>
        </AppTooltip>
      </div>
    `,
  }),
};
