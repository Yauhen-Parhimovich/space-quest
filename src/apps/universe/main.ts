import '@shared/ui/styles/global.css';

import { createPinia } from 'pinia';
import { createApp } from 'vue';
import { createWebHistory } from 'vue-router';

import { loadContentBundle, Locale } from '@modules/content';

import App from './App.vue';
import { universeContextKey } from './composables';
import { PROFESSIONAL_URL, UNIVERSE_TEXTS } from './model';
import { createUniverseRouter } from './router';

/** Пока Universe только на русском; переключатель языка появится вместе с EN-редактурой. */
const locale = Locale.RU;

async function mountUniverse(): Promise<void> {
  try {
    const content = await loadContentBundle(locale);
    const app = createApp(App);
    app.provide(universeContextKey, {
      locale,
      content,
      texts: UNIVERSE_TEXTS[locale],
      professionalUrl: PROFESSIONAL_URL,
    });
    app.use(createPinia());
    app.use(createUniverseRouter(createWebHistory(import.meta.env.BASE_URL)));
    app.mount('#app');
  } catch (error: unknown) {
    console.error('Universe failed to start', error);
  }
}

void mountUniverse();
