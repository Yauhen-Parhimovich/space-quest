import { onBeforeUnmount, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import type { RouteLocationRaw } from 'vue-router';

/**
 * Esc на экране сцены — назад к карте (9.D3). Клавишу, которую уже обработали (диалог,
 * уведомление), и Esc в поле ввода не трогаем; без цели (`undefined`) — ничего.
 */
export function useEscapeBack(getTarget: () => RouteLocationRaw | undefined): void {
  const router = useRouter();

  function handleKeydown(event: KeyboardEvent): void {
    const target = getTarget();
    const isTyping =
      event.target instanceof HTMLElement && event.target.closest('input, textarea') !== null;
    if (event.key !== 'Escape' || event.defaultPrevented || isTyping || target === undefined) {
      return;
    }
    void router.push(target);
  }

  onMounted(() => {
    window.addEventListener('keydown', handleKeydown);
  });

  onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleKeydown);
  });
}
