import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { Ref } from 'vue';

import { getCenteredScrollLeft, getScrollEdges } from '../model';
import type { ScrollEdges } from '../model';

/**
 * Навигация с горизонтальной прокруткой (мобильный таб-бар, 10.A6): за каким краем спрятаны
 * пункты — для маски-градиента, — и прокрутка к активному пункту при старте и смене раздела.
 * Плавность и её отключение при `prefers-reduced-motion` задаёт CSS (`scroll-behavior`); полоса
 * без переполнения (рейл на десктопе) остаётся на месте.
 */
export function useNavScroll(
  nav: Readonly<Ref<HTMLElement | null>>,
  current: Readonly<Ref<string>>,
): Readonly<Ref<ScrollEdges>> {
  const edges = ref<ScrollEdges>({ start: false, end: false });
  let observer: ResizeObserver | undefined;

  function measure(): void {
    if (nav.value) {
      edges.value = getScrollEdges(nav.value);
    }
  }

  function scrollToCurrent(): void {
    const strip = nav.value;
    const item = strip?.querySelector('[aria-current="page"]');
    if (strip && item) {
      const stripBox = strip.getBoundingClientRect();
      const itemBox = item.getBoundingClientRect();
      const itemStart = strip.scrollLeft + itemBox.left - stripBox.left;
      strip.scrollLeft = getCenteredScrollLeft(strip, itemStart, itemBox.width);
    }
    measure();
  }

  watch(current, scrollToCurrent, { flush: 'post' });

  onMounted(() => {
    nav.value?.addEventListener('scroll', measure, { passive: true });
    // Ширина пунктов меняется после загрузки шрифта, полосы — с окном: позицию пересчитываем.
    if (typeof ResizeObserver !== 'undefined' && nav.value) {
      const resizeObserver = new ResizeObserver(scrollToCurrent);
      for (const element of [nav.value, ...nav.value.children]) {
        resizeObserver.observe(element);
      }
      observer = resizeObserver;
    }
    scrollToCurrent();
  });

  onBeforeUnmount(() => {
    nav.value?.removeEventListener('scroll', measure);
    observer?.disconnect();
  });

  return edges;
}
