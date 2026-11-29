import '../stories.css';

import type { Meta, StoryObj } from '@storybook/vue3-vite';

import AppNavRail from './AppNavRail.vue';

const items = [
  { id: 'home', label: 'Главная', href: '#home', glyph: '◆' },
  { id: 'projects', label: 'Проекты', href: '#projects', glyph: '▣' },
  { id: 'expertise', label: 'Экспертиза', href: '#expertise', glyph: '✦' },
  { id: 'experience', label: 'Опыт', href: '#experience', glyph: '◷' },
  { id: 'lab', label: 'Лаборатория', href: '#lab', glyph: '⚗' },
  { id: 'contact', label: 'Контакты', href: '#contact', glyph: '✉' },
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
