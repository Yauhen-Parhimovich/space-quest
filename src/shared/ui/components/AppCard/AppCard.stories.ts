import '../stories.css';

import type { Meta, StoryObj } from '@storybook/vue3-vite';

import AppStatusBadge from '../AppStatusBadge/AppStatusBadge.vue';
import AppTag from '../AppTag/AppTag.vue';
import AppCard from './AppCard.vue';

const meta = {
  title: 'Components/Card',
  component: AppCard,
} satisfies Meta<typeof AppCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Featured: Story = {
  render: () => ({
    components: { AppCard, AppStatusBadge, AppTag },
    template: `
      <div class="story__grid">
        <app-card v-for="n in 3" :key="n" variant="featured" interactive>
          <template #header><span class="dq-eyebrow">Кейс 0{{ n }}</span></template>
          <h3 class="dq-title"><a class="app-card-link" href="#case">Пример кейса {{ n }}</a></h3>
          <p class="dq-body-sm">Нейтральный текст-заполнитель для проверки композиции карточки.</p>
          <template #footer>
            <app-status-badge tone="accent">Demo</app-status-badge>
          </template>
        </app-card>
      </div>
    `,
  }),
};

export const Compact: Story = {
  render: () => ({
    components: { AppCard, AppTag },
    template: `
      <ul class="story__grid">
        <app-card v-for="n in 4" :key="n" tag="li">
          <h3 class="dq-subtitle">Компактная карточка {{ n }}</h3>
          <p class="dq-caption">Короткое описание</p>
          <template #footer>
            <app-tag>TypeScript</app-tag>
            <app-tag tone="accent">Vue</app-tag>
          </template>
        </app-card>
      </ul>
    `,
  }),
};
