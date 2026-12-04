import { computed, onBeforeUnmount, onMounted, shallowRef } from 'vue';

import { MAX_FRAME_SECONDS, SHIP_DEPTH, SHIP_START } from './flight.constants.ts';
import {
  checkShipAtRest,
  getDirectionByKey,
  getNearestSystem,
  getThrust,
  jumpToSystem,
  moveShipByStep,
  nudgeShip,
  stepAutopilot,
  stepShip,
} from './flight.utils.ts';
import type { FlightDirection } from './flight.enums.ts';
import type { FlightSystem, ShipFlight, ShipFlightOptions, ShipState } from './flight.types.ts';

/** Поле ввода забирает клавиши себе: WASD в нём — текст, а не управление. */
function checkEditable(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  );
}

/** Пробел на кнопке или ссылке нажимает их — сканер его не перехватывает. */
function checkActivatable(target: EventTarget | null): boolean {
  return target instanceof HTMLButtonElement || target instanceof HTMLAnchorElement;
}

/**
 * Свободный полёт (GDD §7): тяга стрелками/WASD и крестиком с инерцией, автопилот «Проложить
 * курс». Кадры считаются только пока корабль движется. При reduced motion анимации нет: каждое
 * нажатие — шаг, курс — мгновенный перелёт. Клавиши, которые уже обработала сцена (стрелки по
 * её объектам), кораблём не перехватываются; Escape — выход на карту, пробел — скан.
 */
export function useShipFlight(options: ShipFlightOptions): ShipFlight {
  const { systems, reducedMotion, onExit, onScan } = options;

  const ship = shallowRef<ShipState>(SHIP_START);
  const courseId = shallowRef<string | undefined>();
  const arrivedId = shallowRef<string | undefined>();
  const held = new Set<FlightDirection>();
  let frame: number | undefined;
  let lastTime: number | undefined;

  const sceneShip = computed(() => ({
    position: { ...ship.value.position, z: SHIP_DEPTH },
    heading: ship.value.heading,
  }));

  const nearestId = computed(() => getNearestSystem(ship.value.position, systems()));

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
      const thrust = getThrust(held);
      if (held.size === 0 && checkShipAtRest(ship.value)) {
        stopLoop();
        return;
      }
      ship.value = stepShip(ship.value, thrust, seconds);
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

  function press(direction: FlightDirection): void {
    takeControl();
    if (reducedMotion) {
      ship.value = moveShipByStep(ship.value, direction);
      return;
    }
    held.add(direction);
    startLoop();
  }

  function release(direction: FlightDirection): void {
    held.delete(direction);
  }

  function nudge(direction: FlightDirection): void {
    takeControl();
    if (reducedMotion) {
      ship.value = moveShipByStep(ship.value, direction);
      return;
    }
    ship.value = nudgeShip(ship.value, direction);
    startLoop();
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
    if (event.code === 'Space' && !checkActivatable(event.target)) {
      event.preventDefault();
      if (!event.repeat) {
        onScan();
      }
      return;
    }
    const direction = getDirectionByKey(event.code);
    if (direction === undefined) {
      return;
    }
    // Стрелки не прокручивают страницу во время полёта.
    event.preventDefault();
    if (event.repeat && !reducedMotion) {
      return;
    }
    press(direction);
  }

  function handleKeyup(event: KeyboardEvent): void {
    const direction = getDirectionByKey(event.code);
    if (direction !== undefined) {
      release(direction);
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

  return { ship, sceneShip, courseId, arrivedId, nearestId, press, release, nudge, setCourse };
}
