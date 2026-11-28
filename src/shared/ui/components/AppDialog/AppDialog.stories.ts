import { shallowRef } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import AppButton from '../AppButton/AppButton.vue';
import AppDialog from './AppDialog.vue';

const meta = {
  title: 'Components/Dialog',
  component: AppDialog,
  args: {
    title: 'Связаться',
    description: 'Выберите удобный канал связи.',
  },
} satisfies Meta<typeof AppDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => ({
    components: { AppDialog, AppButton },
    setup: () => ({ args, open: shallowRef(true) }),
    template: `
      <div>
        <AppButton @click="open = true">Открыть диалог</AppButton>
        <AppDialog v-model:open="open" :title="args.title" :description="args.description">
          <p class="dq-body-sm">Esc, клик по фону или кнопка «Закрыть» закрывают окно.</p>
          <template #footer>
            <AppButton variant="quiet" size="sm" @click="open = false">Отмена</AppButton>
            <AppButton size="sm" @click="open = false">Готово</AppButton>
          </template>
        </AppDialog>
      </div>
    `,
  }),
};
