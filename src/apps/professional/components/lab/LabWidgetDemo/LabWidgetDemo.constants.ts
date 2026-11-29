import type { Locale } from '@modules/content';
import type { WidgetPreviewLabels, WidgetTexts } from '@modules/framework-agnostic';
import type { ExperimentPresentation } from '@modules/lab';

/** Тексты песочницы Framework-agnostic UI; типизированы контрактом модуля. */
export const WIDGET_TEXTS: Readonly<Record<Locale, WidgetTexts>> = {
  ru: {
    fields: {
      host: { label: 'Хост в цикле' },
      value: { label: 'Оценка' },
      cycles: { label: 'Циклы mount / unmount' },
      cleanup: { label: 'Очистка при отключении', hint: 'Снимать глобальный обработчик' },
    },
    hosts: { vue: 'Vue-хост', vanilla: 'Хост без фреймворка' },
    fixtures: {
      clean: { label: 'Чистый жизненный цикл' },
      leak: { label: 'Утечка во Vue', description: 'Каждый цикл оставляет обработчик resize.' },
      'vanilla-leak': {
        label: 'Утечка без фреймворка',
        description: 'Хост ни при чём: убирать за собой должен элемент.',
      },
    },
    issues: { leak: 'Глобальные обработчики переживают свои виджеты' },
  },
  en: {
    fields: {
      host: { label: 'Cycled host' },
      value: { label: 'Rating' },
      cycles: { label: 'Mount / unmount cycles' },
      cleanup: { label: 'Cleanup on disconnect', hint: 'Remove the global listener' },
    },
    hosts: { vue: 'Vue host', vanilla: 'Vanilla host' },
    fixtures: {
      clean: { label: 'Clean lifecycle' },
      leak: { label: 'Leak in Vue', description: 'Every cycle leaves a resize listener.' },
      'vanilla-leak': {
        label: 'Leak in vanilla',
        description: 'The host does not matter: the element must clean up.',
      },
    },
    issues: { leak: 'Global listeners outlive their widgets' },
  },
};

export const WIDGET_PREVIEW_LABELS: Readonly<Record<Locale, WidgetPreviewLabels>> = {
  ru: {
    clean: 'Чисто: по обработчику на живой виджет',
    leak: 'Утечка: обработчики переживают виджеты',
    expected: 'Ожидается обработчиков',
    measured: 'Измерено обработчиков',
    leaked: 'Утекло',
    hosts: { vue: 'Vue-хост', vanilla: 'Хост без фреймворка' },
    widget: 'Оценка',
    events: 'Последнее событие',
    noEvents: 'Выберите оценку в любом хосте.',
  },
  en: {
    clean: 'Clean: one listener per live widget',
    leak: 'Leak: listeners outlive their widgets',
    expected: 'Expected listeners',
    measured: 'Measured listeners',
    leaked: 'Leaked',
    hosts: { vue: 'Vue host', vanilla: 'Vanilla host' },
    widget: 'Rating',
    events: 'Last event',
    noEvents: 'Pick a rating in either host.',
  },
};

const ELEMENT_SOURCE = {
  id: 'element',
  label: 'ratingElement.ts',
  code: [
    'connectedCallback(): void {',
    '  this.#render();',
    "  this.#release = (this.#scope ?? defaultScope).listen(window, 'resize', this.#handleResize);",
    '}',
    '',
    'disconnectedCallback(): void {',
    '  if (!this.leaky) {',
    '    this.#release?.();',
    '  }',
    '  this.#release = null;',
    '}',
    '',
    '// Событие пересекает границу Shadow DOM и типизировано для любого хоста.',
    'this.dispatchEvent(new CustomEvent(RATING_EVENT, { detail, bubbles: true, composed: true }));',
  ].join('\n'),
};

const HOSTS_SOURCE = {
  id: 'hosts',
  label: 'RatingVueHost.vue / vanillaHost.ts',
  code: [
    '<dq-rating :value="value" :label="label" :scope.prop="scope" @dq-rate="handleRate" />',
    '',
    'const element = document.createElement(RATING_TAG); // RatingElement',
    'element.addEventListener(RATING_EVENT, handleRate); // RatingChangeEvent',
  ].join('\n'),
};

export const WIDGET_PRESENTATION: Readonly<Record<Locale, ExperimentPresentation>> = {
  ru: {
    title: 'Framework-agnostic UI',
    task: 'Отключите очистку и посчитайте оставшиеся обработчики.',
    story: [
      'Один custom element и два хоста: контракт — атрибуты, свойства и события, а не фреймворк.',
      'Жизненный цикл — забота элемента: disconnectedCallback должен отменять connectedCallback.',
    ],
    sources: [ELEMENT_SOURCE, HOSTS_SOURCE],
  },
  en: {
    title: 'Framework-agnostic UI',
    task: 'Turn off cleanup and count the listeners left behind.',
    story: [
      'One custom element, two hosts: the contract is attributes, properties and events.',
      'Lifecycle is the element’s job: disconnectedCallback must undo connectedCallback.',
    ],
    sources: [ELEMENT_SOURCE, HOSTS_SOURCE],
  },
};
