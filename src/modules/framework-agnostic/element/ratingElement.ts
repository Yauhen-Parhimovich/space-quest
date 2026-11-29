import { RATING_EVENT, RATING_MAX, RATING_TAG } from '../model';
import { createListenerScope } from './listenerScope.ts';
import type { ListenerScope, RatingChangeDetail, RatingChangeEvent, RatingElement } from '../model';

declare global {
  // Расширение глобальных карт DOM возможно только через interface (declaration merging).
  // oxlint-disable-next-line typescript/consistent-type-definitions
  interface HTMLElementTagNameMap {
    [RATING_TAG]: RatingElement;
  }
  // oxlint-disable-next-line typescript/consistent-type-definitions
  interface HTMLElementEventMap {
    [RATING_EVENT]: RatingChangeEvent;
  }
}

/** Подписки элементов, которым хост не передал свой учёт. */
const defaultScope = createListenerScope();

/** Стили живут в Shadow DOM: снаружи их не перебить, токены `--dq-*` наследуются. */
const styles = `
  :host { display: inline-block; font: inherit; color: var(--dq-color-text-base, currentColor); }
  .rating { display: inline-flex; gap: 4px; }
  button {
    min-width: 32px; min-height: 32px; padding: 0; font-size: 18px; line-height: 1;
    color: var(--dq-color-text-faint, GrayText); cursor: pointer;
    background: transparent; border: 1px solid var(--dq-color-line-soft, currentColor);
    border-radius: 6px;
  }
  button[aria-pressed='true'] { color: var(--dq-color-accent-base, Highlight); }
  button:focus-visible { outline: 2px solid var(--dq-color-focus-ring, Highlight); outline-offset: 2px; }
  :host([compact]) button { min-width: 24px; min-height: 24px; font-size: 14px; }
`;

function parseNumber(value: string | null, fallback: number): number {
  const parsed = Number(value);
  return value === null || Number.isNaN(parsed) ? fallback : parsed;
}

function checkButton(target: EventTarget | null): target is HTMLButtonElement {
  return target instanceof HTMLButtonElement;
}

/**
 * Регистрирует `<dq-rating>` — виджет оценки без фреймворка: Shadow DOM, атрибуты и свойства,
 * событие `dq-rate` с типизированной деталью, глобальная подписка на `resize` с отпиской в
 * `disconnectedCallback`. Класс создаётся внутри функции: при SSR `HTMLElement` не существует.
 */
export function defineRatingElement(): void {
  if (typeof customElements === 'undefined' || customElements.get(RATING_TAG) !== undefined) {
    return;
  }

  class DqRating extends HTMLElement {
    static observedAttributes = ['value', 'max', 'label'];

    #root: ShadowRoot;
    #scope: ListenerScope | null = null;
    #release: (() => void) | null = null;

    constructor() {
      super();
      this.#root = this.attachShadow({ mode: 'open' });
      this.#root.addEventListener('click', (event) => {
        this.#handleClick(event);
      });
    }

    get value(): number {
      return Math.min(Math.max(parseNumber(this.getAttribute('value'), 0), 0), this.max);
    }

    set value(value: number) {
      this.setAttribute('value', String(value));
    }

    get max(): number {
      return parseNumber(this.getAttribute('max'), RATING_MAX);
    }

    set max(value: number) {
      this.setAttribute('max', String(value));
    }

    get label(): string {
      return this.getAttribute('label') ?? '';
    }

    set label(value: string) {
      this.setAttribute('label', value);
    }

    get leaky(): boolean {
      return this.hasAttribute('leaky');
    }

    set leaky(value: boolean) {
      this.toggleAttribute('leaky', value);
    }

    get scope(): ListenerScope | null {
      return this.#scope;
    }

    set scope(value: ListenerScope | null) {
      this.#scope = value;
    }

    connectedCallback(): void {
      this.#render();
      this.#release = (this.#scope ?? defaultScope).listen(window, 'resize', this.#handleResize);
      this.#handleResize();
    }

    disconnectedCallback(): void {
      // Утечка намеренная и только по флагу: без отписки обработчик переживёт элемент.
      if (!this.leaky) {
        this.#release?.();
      }
      this.#release = null;
    }

    attributeChangedCallback(): void {
      if (this.isConnected) {
        this.#render();
      }
    }

    #handleResize = (): void => {
      this.toggleAttribute('compact', window.innerWidth < 480);
    };

    #handleClick(event: Event): void {
      const button = event.composedPath().find(checkButton);
      if (button === undefined) {
        return;
      }
      const previous = this.value;
      const value = parseNumber(button.dataset['value'] ?? null, previous);
      this.value = value;
      const detail: RatingChangeDetail = { value, previous };
      this.dispatchEvent(new CustomEvent(RATING_EVENT, { detail, bubbles: true, composed: true }));
    }

    /** DOM строится узлами, а не `innerHTML`: подпись хоста не исполняется как разметка. */
    #render(): void {
      const style = document.createElement('style');
      style.textContent = styles;
      const group = document.createElement('div');
      group.className = 'rating';
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', this.label);
      for (let index = 1; index <= this.max; index += 1) {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('part', 'star');
        button.dataset['value'] = String(index);
        button.setAttribute('aria-label', `${index} / ${this.max}`);
        button.setAttribute('aria-pressed', String(index <= this.value));
        button.textContent = '★';
        group.append(button);
      }
      this.#root.replaceChildren(style, group);
    }
  }

  customElements.define(RATING_TAG, DqRating);
}
