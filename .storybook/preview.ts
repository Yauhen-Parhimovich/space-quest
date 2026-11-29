import '@shared/ui/styles/global.css';

import type { Preview } from '@storybook/vue3-vite';

const preview: Preview = {
  parameters: {
    layout: 'padded',
    // Фон страницы задаёт глобальная таблица стилей, а не аддон Storybook.
    backgrounds: { disable: true },
    a11y: { test: 'error' },
  },
};

export default preview;
