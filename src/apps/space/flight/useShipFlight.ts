import { computed, onBeforeUnmount, onMounted, shallowRef } from 'vue';

import { MAX_FRAME_SECONDS, SHIP_START } from './flight.constants.ts';
import {
  checkShipAtRest,
  getControlByKey,
  getDockTarget,
  getFlightState,
  getNearestSystem,
  getPilotInput,
  jumpToSystem,
  moveShipByStep,
  nudgeShip,
  stepAutopilot,
  stepShip,
} from './flight.utils.ts';
import type { FlightControl } from './flight.enums.ts';
import type { FlightSystem, ShipFlight, ShipFlightOptions, ShipState } from './flight.types.ts';

/** Поле ввода забирает клавиши себе: WASD в нём — текст, а не управление. */
function checkEditable(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  );
}

/** Пробел и Enter на кнопке или ссылке нажимают их — скан и стыковка их не перехватывают. */
function checkActivatable(target: EventTarget | null): boolean {
  return target instanceof HTMLButtonElement || target instanceof HTMLAnchorElement;
}

/**
 * Свободный полёт (GDD §7, макет 10.D10): управление от корабля — ← → / A D поворот, ↑ / W тяга,
 * ↓ / S тормоз — клавишами и пультом, автопилот «Проложить курс». Кадры считаются, пока корабль
 * движется или зажат орган управления. При reduced motion анимации нет: каждое нажатие — шаг
 * (поворот на 15° или сдвиг), курс — мгновенный перелёт. Клавиши, которые уже обработала сцена,
 * кораблём не перехватываются; Escape — выход на карту, пробел — скан, Enter — стыковка.
 */
export function useShipFlight(options: ShipFlightOptions): ShipFlight {
  const { systems, reducedMotion, onExit, onScan, onDock } = options;

  const ship = shallowRef<ShipState>(SHIP_START);
  const courseId = shallowRef<string | undefined>();
  const arrivedId = shallowRef<string | undefined>();
  const held = new Set<FlightControl>();
  let frame: number | undefined;
  let lastTime: number | undefined;

  const nearestId = computed(() => getNearestSystem(ship.value.position, systems()));
  const dockId = computed(() => getDockTarget(ship.value.position, systems()));
  const state = computed(() => getFlightState(ship.value, courseId.value, arrivedId.value));

  function findSystem(id: string | undefined): FlightSystem | undefined {
    return systems().find((system) => system.id === id);
  }

  function stopLoop(): void {
    if (frame !== undefined) {
      cancelAnimationFrame(frame);
    }
    frame = undefined;
    lastTime = undefined;
  }

  /** Кадр: автопилот или инерционный полёт; когда двигаться нечему, цикл останавливается. */
  function handleFrame(time: number): void {
    const seconds =
      lastTime === undefined ? 0 : Math.min((time - lastTime) / 1000, MAX_FRAME_SECONDS);
    lastTime = time;
    const target = findSystem(courseId.value);
    if (target !== undefined) {
      const step = stepAutopilot(ship.value, target.position, seconds);
      ship.value = step.ship;
      if (step.arrived) {
        arrivedId.value = target.id;
        courseId.value = undefined;
      }
    } else {
      courseId.value = undefined;
      if (held.size === 0 && checkShipAtRest(ship.value)) {
        stopLoop();
        return;
      }
      ship.value = stepShip(ship.value, getPilotInput(held), seconds);
    }
    frame = requestAnimationFrame(handleFrame);
  }

  function startLoop(): void {
    frame ??= requestAnimationFrame(handleFrame);
  }

  /** Ручное управление отменяет курс. */
  function takeControl(): void {
    courseId.value = undefined;
    arrivedId.value = undefined;
  }

  function press(control: FlightControl): void {
    takeControl();
    if (reducedMotion) {
      ship.value = moveShipByStep(ship.value, control);
      return;
    }
    held.add(control);
    startLoop();
  }

  function release(control: FlightControl): void {
    held.delete(control);
  }

  function nudge(control: FlightControl): void {
    takeControl();
    if (reducedMotion) {
      ship.value = moveShipByStep(ship.value, control);
      return;
    }
    ship.value = nudgeShip(ship.value, control);
    startLoop();
  }

  function dock(): void {
    if (dockId.value !== undefined) {
      held.clear();
      onDock(dockId.value);
    }
  }

  function setCourse(id: string): void {
    const target = findSystem(id);
    if (target === undefined) {
      return;
    }
    held.clear();
    arrivedId.value = undefined;
    if (reducedMotion) {
      ship.value = jumpToSystem(ship.value, target.position);
      arrivedId.value = id;
      return;
    }
    courseId.value = id;
    startLoop();
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.defaultPrevented || checkEditable(event.target)) {
      return;
    }
    if (event.key === 'Escape') {
      onExit();
      return;
    }
    if (event.key === 'Enter' && !checkActivatable(event.target)) {
      event.preventDefault();
      if (!event.repeat) {
        dock();
      }
      return;
    }
    if (event.code === 'Space' && !checkActivatable(event.target)) {
      event.preventDefault();
      if (!event.repeat) {
        onScan();
      }
      return;
    }
    const control = getControlByKey(event.code);
    if (control === undefined) {
      return;
    }
    // Стрелки не прокручивают страницу во время полёта.
    event.preventDefault();
    if (event.repeat && !reducedMotion) {
      return;
    }
    press(control);
  }

  function handleKeyup(event: KeyboardEvent): void {
    const control = getControlByKey(event.code);
    if (control !== undefined) {
      release(control);
    }
  }

  /** Окно потеряло фокус — keyup не придёт, поэтому отпускаем всё. */
  function handleBlur(): void {
    held.clear();
  }

  onMounted(() => {
    window.addEventListener('keydown', handleKeydown);
    window.addEventListener('keyup', handleKeyup);
    window.addEventListener('blur', handleBlur);
  });

  onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleKeydown);
    window.removeEventListener('keyup', handleKeyup);
    window.removeEventListener('blur', handleBlur);
    stopLoop();
  });

  return {
    ship,
    courseId,
    arrivedId,
    nearestId,
    dockId,
    state,
    press,
    release,
    nudge,
    setCourse,
    dock,
  };
}
