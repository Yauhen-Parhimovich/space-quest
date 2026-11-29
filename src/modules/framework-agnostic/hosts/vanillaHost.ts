import { defineRatingElement } from '../element';
import { RATING_EVENT, RATING_TAG } from '../model';
import type { MountedHost, RatingChangeEvent, RatingHostOptions } from '../model';

/**
 * Хост без фреймворка: создаёт `<dq-rating>` через DOM API, задаёт свойства и слушает
 * типизированное событие. `unmount` снимает свой обработчик и убирает элемент — дальше отписка
 * от глобальных событий на совести самого элемента.
 */
export function mountVanillaHost(container: HTMLElement, options: RatingHostOptions): MountedHost {
  defineRatingElement();
  const element = document.createElement(RATING_TAG);
  element.scope = options.scope;
  element.leaky = options.leaky;
  element.label = options.label;
  element.value = options.value;
  function handleRate(event: RatingChangeEvent): void {
    options.onRate(event.detail);
  }
  element.addEventListener(RATING_EVENT, handleRate);
  container.append(element);
  return {
    element,
    unmount() {
      element.removeEventListener(RATING_EVENT, handleRate);
      element.remove();
    },
  };
}
