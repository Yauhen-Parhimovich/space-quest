// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';

import { RATING_EVENT, RATING_TAG } from '../model';
import { createListenerScope } from './listenerScope.ts';
import { defineRatingElement } from './ratingElement.ts';

function createRating(options: { leaky?: boolean } = {}) {
  defineRatingElement();
  const scope = createListenerScope();
  const element = document.createElement(RATING_TAG);
  element.scope = scope;
  element.leaky = options.leaky ?? false;
  element.label = 'Rating';
  element.value = 2;
  return { element, scope };
}

function getStars(element: HTMLElement): HTMLButtonElement[] {
  return [...(element.shadowRoot?.querySelectorAll('button') ?? [])];
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('dq-rating', () => {
  it('renders buttons in its shadow root from attributes', () => {
    const { element } = createRating();
    document.body.append(element);
    const stars = getStars(element);
    expect(stars.map((star) => star.getAttribute('aria-pressed'))).toEqual([
      'true',
      'true',
      'false',
      'false',
      'false',
    ]);
    expect(element.shadowRoot?.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe(
      'Rating',
    );
    expect(document.querySelector('button')).toBeNull();
  });

  it('emits a typed, composed event with the previous value', () => {
    const { element } = createRating();
    document.body.append(element);
    const handleRate = vi.fn<(event: HTMLElementEventMap[typeof RATING_EVENT]) => void>();
    document.body.addEventListener(RATING_EVENT, handleRate);
    getStars(element)[3]?.click();
    document.body.removeEventListener(RATING_EVENT, handleRate);

    expect(handleRate).toHaveBeenCalledOnce();
    const [event] = handleRate.mock.calls[0] ?? [];
    expect(event?.detail).toEqual({ value: 4, previous: 2 });
    expect(event?.composed).toBe(true);
    expect(element.getAttribute('value')).toBe('4');
  });

  it('releases its global listener on disconnect', () => {
    const { element, scope } = createRating();
    document.body.append(element);
    expect(scope.count()).toBe(1);
    element.remove();
    expect(scope.count()).toBe(0);
  });

  it('leaks the listener when cleanup is switched off', () => {
    const { element, scope } = createRating({ leaky: true });
    document.body.append(element);
    element.remove();
    expect(scope.count()).toBe(1);
    scope.dispose();
    expect(scope.count()).toBe(0);
  });

  it('clamps the value and ignores a repeated definition', () => {
    const { element } = createRating();
    element.setAttribute('value', '9');
    expect(element.value).toBe(5);
    expect(() => defineRatingElement()).not.toThrow();
  });
});
