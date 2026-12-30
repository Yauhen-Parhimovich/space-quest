import type { FocusFraming, FramePoint, RoomBackdrop } from '@modules/space-assets';

import type { MissionLayer } from './mission.enums.ts';

/** Прямоугольник на фоне лаборатории в долях кадра: левый верхний и правый нижний углы. */
export type RoomFrame = { from: FramePoint; to: FramePoint };

/** Комната миссии: нарисованный фон и кадр; мобильный кадр держит проектор в фокусе (`focus`). */
export type MissionRoom = {
  backdrop: RoomBackdrop;
  focus: FramePoint;
  portraitFraming: FocusFraming;
};

/** Реестр комнат: id кейса → своя лаборатория; кейс без записи берёт общую. */
export type MissionRoomRegistry = Readonly<Partial<Record<string, MissionRoom>>>;

/** Слой миссии в метке, чипе ряда и заголовке панели. */
export type MissionLayerView = {
  id: MissionLayer;
  /** «Слой 2»; у челленджа — «Челлендж». */
  tag: string;
  name: string;
  /** Подпись метки под тегом: название слоя, у челленджа — «Выберите компромисс». */
  subtitle: string;
  /** Чип ряда: «2 · Инженерная глубина», «⚑ Челлендж». */
  chip: string;
};

/**
 * Метка слоя на сцене: точка кадра (узел голограммы или пульт комнаты; без точки — не видна) и
 * сторона подписи — `start`, когда подпись слева от точки. `beside` — метка на узле голограммы:
 * подпись сбоку на высоте узла (макет 10.D8), а не над точкой, как на пульте.
 */
export type LayerMark = { id: MissionLayer; point?: FramePoint; start: boolean; beside: boolean };

/** Факт брифа: проблема, решение или результат. */
type MissionFact = { id: string; label: string; text: string };

/** Доказательство кейса: утверждение и пояснение к нему. */
type MissionClaimView = {
  id: string;
  statement: string;
  note: string | undefined;
};

/** Экран миссии по кейсу: шапка, содержимое трёх слоёв и путь назад к системе. */
export type MissionView = {
  id: string;
  label: string;
  header: { eyebrow: string; title: string; lead: string };
  /** «Что вы видите» — строка о голограмме кейса; пустая, если её нет в контенте. */
  hologram: string;
  brief: MissionFact[];
  /** Роль автора, затем границы его вклада. */
  contribution: readonly string[];
  /** Пустой, если в контенте его нет. */
  context: string;
  stack: readonly string[];
  tradeoffs: readonly string[];
  claims: MissionClaimView[];
  sector: { title: string; back: string; path: string };
  labs: Array<{ id: string; title: string; path: string }>;
};
