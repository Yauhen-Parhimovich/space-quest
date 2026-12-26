import '@shared/ui/styles/global.css';

import { createPinia } from 'pinia';
import { createApp } from 'vue';
import { createWebHistory } from 'vue-router';

import { loadContentBundle, Locale } from '@modules/content';

import App from './App.vue';
import { spaceContextKey } from './composables';
import { loadSpaceTexts, PROFESSIONAL_URL } from './model';
import { createSpaceRouter, prefetchScreens } from './router';

/** Пока Space только на русском; переключатель языка появится вместе с EN-редактурой. */
const locale = Locale.RU;

async function mountSpace(): Promise<void> {
  try {
    const [content, texts] = await Promise.all([loadContentBundle(locale), loadSpaceTexts(locale)]);
    const app = createApp(App);
    app.provide(spaceContextKey, {
      locale,
      content,
      texts,
      professionalUrl: PROFESSIONAL_URL,
    });
    app.use(createPinia());
    app.use(createSpaceRouter(createWebHistory(import.meta.env.BASE_URL)));
    app.mount('#app');
    prefetchScreens();
  } catch (error: unknown) {
    console.error('Space failed to start', error);
  }
}

void mountSpace();
