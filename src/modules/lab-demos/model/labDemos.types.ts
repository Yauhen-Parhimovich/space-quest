import type { Locale } from '@modules/content';
import type { LabLabels } from '@modules/lab';

/**
 * Входы любой песочницы. Приложение передаёт локаль и уже локализованные подписи воркспейса;
 * вкладка — `v-model:tab`, где её хранить (hash страницы, состояние экрана), решает приложение.
 */
export type LabDemoProps = {
  locale: Locale;
  labels: LabLabels;
};
