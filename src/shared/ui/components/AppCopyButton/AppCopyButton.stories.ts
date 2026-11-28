import type { Meta, StoryObj } from '@storybook/vue3-vite';

import AppCopyButton from './AppCopyButton.vue';

const meta = {
  title: 'Components/CopyButton',
  component: AppCopyButton,
  args: { value: 'hello@example.com' },
} satisfies Meta<typeof AppCopyButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Click to copy; the result is announced through a polite live region. */
export const Default: Story = {};
