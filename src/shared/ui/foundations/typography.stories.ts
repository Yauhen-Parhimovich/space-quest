import './foundations.css';

import type { Meta, StoryObj } from '@storybook/vue3-vite';

const meta = {
  title: 'Foundations/Typography',
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const scale = [
  { className: 'dq-display', sample: 'Display 104' },
  { className: 'dq-heading-lg', sample: 'Заголовок страницы' },
  { className: 'dq-heading-md', sample: 'Section heading' },
  { className: 'dq-heading-sm', sample: 'Подраздел' },
  { className: 'dq-title', sample: 'Card title' },
  { className: 'dq-subtitle', sample: 'Подзаголовок карточки' },
  {
    className: 'dq-lead',
    sample:
      'Lead paragraph — вводный абзац под заголовком, приглушённый цвет и свободный интерлиньяж.',
  },
  {
    className: 'dq-body',
    sample: 'Основной текст. The quick brown fox jumps over the lazy dog — 0123456789.',
  },
  { className: 'dq-body-sm', sample: 'Компактный текст для карточек и списков.' },
  { className: 'dq-caption', sample: 'Caption · подпись к элементу' },
  { className: 'dq-eyebrow', sample: 'Eyebrow · надзаголовок' },
  { className: 'dq-meta', sample: 'Meta · 2026' },
  { className: 'dq-mono', sample: 'const answer = 42; // моноширинный' },
] as const;

export const Scale: Story = {
  render: () => ({
    setup() {
      return { scale };
    },
    template: `
      <div class="foundation">
        <div v-for="item in scale" :key="item.className" class="foundation__row">
          <code class="dq-caption">.{{ item.className }}</code>
          <p :class="item.className">{{ item.sample }}</p>
        </div>
      </div>
    `,
  }),
};
