/// <reference lib="dom" />

/**
 * Элементы управления, у которых зона нажатия меньше 44×44 px (10.Q9). Выполняется в браузере
 * (`page.evaluate`). Проверяется попадание, а не размер блока: невидимую зону может обрезать ряд с
 * прокруткой или перекрыть сосед. `root` сужает поиск до открытого листа или окна. Ссылки внутри текста (`display: inline`) не проверяются.
 */
export function findSmallTargets(root = 'body'): string[] {
  const reach = 21;
  const offsets = [
    [0, -reach],
    [0, reach],
    [-reach, 0],
    [reach, 0],
  ] as const;
  const selector = 'a, button, select, input, summary, [role="button"], [role="tab"]';

  return [...document.querySelectorAll<HTMLElement>(`${root} :is(${selector})`)].flatMap(
    (control) => {
      // Флажок и переключатель нажимаются всей подписью.
      const isChoice = control.matches('input[type="checkbox"], input[type="radio"]');
      const target = isChoice ? (control.closest('label') ?? control) : control;
      const isSkipLink = control.matches('[class*="__skip"]');
      const isShown = target.checkVisibility({ visibilityProperty: true, opacityProperty: true });
      if (!isShown || isSkipLink || getComputedStyle(target).display === 'inline') {
        return [];
      }
      target.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
      const { left, top, width, height } = target.getBoundingClientRect();
      if (width < 3 || height < 3) {
        return [];
      }
      const x = left + width / 2;
      const y = top + height / 2;
      const isLarge = offsets.every(([dx, dy]) => {
        const hit = document.elementFromPoint(x + dx, y + dy);
        return hit !== null && target.contains(hit);
      });
      const name = (target.ariaLabel ?? target.textContent).trim().replaceAll(/\s+/g, ' ');
      return isLarge
        ? []
        : [`${target.className} "${name}" ${Math.round(width)}×${Math.round(height)}`];
    },
  );
}
