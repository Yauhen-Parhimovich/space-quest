import '../stories.css';

import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { IconName } from '@shared/ui/model';

import AppNavRail from './AppNavRail.vue';

const items = [
  { id: 'home', label: 'Главная', href: '#home', icon: IconName.HOME },
  { id: 'projects', label: 'Проекты', href: '#projects', icon: IconName.PROJECTS },
  { id: 'expertise', label: 'Компетенции', href: '#expertise', icon: IconName.EXPERTISE },
  { id: 'experience', label: 'Опыт', href: '#experience', icon: IconName.EXPERIENCE },
  { id: 'lab', label: 'Лаборатория', href: '#lab', icon: IconName.LAB },
  { id: 'contact', label: 'Контакты', href: '#contact', icon: IconName.CONTACT },
];

const meta = {
  title: 'Components/NavRail',
  component: AppNavRail,
  args: { items, currentId: 'projects', compact: false },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof AppNavRail>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Expanded: Story = {
  render: (args) => ({
    components: { AppNavRail },
    setup: () => ({ args }),
    template: `
      <div class="story__frame">
        <app-nav-rail v-bind="args">
          <template #brand><span class="dq-eyebrow">Dev Quest</span></template>
          <template #footer><span class="dq-caption">RU · EN</span></template>
        </app-nav-rail>
        <main class="story__frame-main dq-body">Контент страницы</main>
      </div>
    `,
  }),
};

export const Compact: Story = {
  ...Expanded,
  args: { compact: true },
};
