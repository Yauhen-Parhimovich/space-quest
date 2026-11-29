import './foundations.css';

import type { Meta, StoryObj } from '@storybook/vue3-vite';

const meta = {
  title: 'Foundations/Focus',
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/** Пройдите Tab по элементам: каждый фокусируемый элемент получает одно и то же видимое кольцо. */
export const KeyboardFocus: Story = {
  render: () => ({
    template: `
      <div class="foundation">
        <p class="dq-body-sm">Нажмите Tab — у каждого элемента виден одинаковый фокус.</p>
        <div class="foundation__controls">
          <button type="button" class="foundation__control">Button</button>
          <a href="#focus" class="foundation__control">Link</a>
          <input class="foundation__control" aria-label="Text field" placeholder="Input" />
          <select class="foundation__control" aria-label="Select">
            <option>Select</option>
          </select>
        </div>
      </div>
    `,
  }),
};
