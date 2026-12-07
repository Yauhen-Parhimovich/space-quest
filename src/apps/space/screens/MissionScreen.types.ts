import type { MissionLayer } from '../mission';

export type MissionScreenProps = { id: string };

/** Слой миссии в метке, чипе ряда и заголовке панели. */
export type MissionLayerView = {
  id: MissionLayer;
  /** «Слой 2»; у челленджа — «Челлендж». */
  tag: string;
  name: string;
  /** Подпись метки под тегом: название слоя, у челленджа — «Выбери компромисс». */
  subtitle: string;
  /** Чип ряда: «2 · Инженерная глубина», «⚑ Челлендж». */
  chip: string;
};
