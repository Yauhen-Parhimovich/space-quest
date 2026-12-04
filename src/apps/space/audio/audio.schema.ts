import * as v from 'valibot';

import { MAX_VOLUME } from './audio.constants.ts';

const VolumeSchema = v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(MAX_VOLUME));

/** Сохранённые настройки звука; живут под своим ключом и не сбрасываются вместе с прогрессом. */
export const SoundSettingsSchema = v.object({
  enabled: v.boolean(),
  /** Громкость в процентах, 0…100. */
  fx: VolumeSchema,
  music: VolumeSchema,
});
