import '../stories.css';

import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { ButtonSize, ButtonVariant } from '@shared/ui/model';

import AppButton from './AppButton.vue';

const meta = {
  title: 'Components/Button',
  component: AppButton,
  args: { variant: ButtonVariant.PRIMARY, size: ButtonSize.MD },
  argTypes: {
    variant: { control: 'inline-radio', options: Object.values(ButtonVariant) },
    size: { control: 'inline-radio', options: Object.values(ButtonSize) },
  },
} satisfies Meta<typeof AppButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => ({
    components: { AppButton },
    setup: () => ({ args }),
    template: '<app-button v-bind="args">Войти во вселенную</app-button>',
  }),
};

export const Variants: Story = {
  render: () => ({
    components: { AppButton },
    setup: () => ({ variants: Object.values(ButtonVariant), sizes: Object.values(ButtonSize) }),
    template: `
      <div class="story">
        <div v-for="size in sizes" :key="size" class="story__row">
          <app-button v-for="variant in variants" :key="variant" :variant="variant" :size="size">
            {{ variant }} · {{ size }}
          </app-button>
        </div>
      </div>
    `,
  }),
};

export const States: Story = {
  render: () => ({
    components: { AppButton },
    template: `
      <div class="story__row">
        <app-button disabled>Disabled</app-button>
        <app-button loading>Loading</app-button>
        <app-button href="#projects" variant="secondary">Link as button</app-button>
        <app-button variant="quiet" icon-only aria-label="Меню"><span aria-hidden="true">☰</span></app-button>
      </div>
    `,
  }),
};
