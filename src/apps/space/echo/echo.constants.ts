import { EchoFragment } from '../journal';

/** Фрагмент, который выдаёт только команда `listen` (GDD §6). */
export const LISTEN_FRAGMENT: EchoFragment = EchoFragment.FIFTH;

/** Сколько фрагментов нужно, чтобы `listen` расшифровал сигнал. */
export const LISTEN_MIN_FRAGMENTS = 4;

/** Все фрагменты в порядке сюжета. */
export const ECHO_FRAGMENTS: readonly EchoFragment[] = Object.values(EchoFragment);
