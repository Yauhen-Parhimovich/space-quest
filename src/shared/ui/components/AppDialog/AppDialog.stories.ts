import { shallowRef } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { DialogPlacement } from '@shared/ui/model';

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
        <app-button @click="open = true">Открыть диалог</app-button>
        <app-dialog v-model:open="open" :title="args.title" :description="args.description">
          <p class="dq-body-sm">Esc, клик по фону или кнопка «Закрыть» закрывают окно.</p>
          <template #footer>
            <app-button variant="quiet" size="sm" @click="open = false">Отмена</app-button>
            <app-button size="sm" @click="open = false">Готово</app-button>
          </template>
        </app-dialog>
      </div>
    `,
  }),
};

export const Bottom: Story = {
  args: { title: 'Ещё', description: 'Лист у нижнего края.', placement: DialogPlacement.BOTTOM },
  render: (args) => ({
    components: { AppDialog },
    setup: () => ({ args, open: shallowRef(true) }),
    template: `
      <app-dialog v-bind="args" v-model:open="open">
        <p class="dq-body-sm">Свайп вниз за шапку, Esc или клик по фону закрывают лист.</p>
      </app-dialog>
    `,
  }),
};
