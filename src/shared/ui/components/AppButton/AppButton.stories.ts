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
    template: '<AppButton v-bind="args">Войти во вселенную</AppButton>',
  }),
};

export const Variants: Story = {
  render: () => ({
    components: { AppButton },
    setup: () => ({ variants: Object.values(ButtonVariant), sizes: Object.values(ButtonSize) }),
    template: `
      <div class="story">
        <div v-for="size in sizes" :key="size" class="story__row">
          <AppButton v-for="variant in variants" :key="variant" :variant="variant" :size="size">
            {{ variant }} · {{ size }}
          </AppButton>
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
        <AppButton disabled>Disabled</AppButton>
        <AppButton loading>Loading</AppButton>
        <AppButton href="#projects" variant="secondary">Link as button</AppButton>
        <AppButton variant="quiet" icon-only aria-label="Меню"><span aria-hidden="true">☰</span></AppButton>
      </div>
    `,
  }),
};
