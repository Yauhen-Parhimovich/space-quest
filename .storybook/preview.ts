import '@shared/ui/styles/global.css';

import type { Preview } from '@storybook/vue3-vite';

const preview: Preview = {
  parameters: {
    layout: 'padded',
    // The page background comes from the global stylesheet, not from the Storybook addon.
    backgrounds: { disable: true },
    a11y: { test: 'error' },
  },
};

export default preview;
