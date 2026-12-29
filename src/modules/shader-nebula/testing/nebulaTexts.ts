import type { NebulaPreviewLabels } from '../components';
import type { NebulaTexts } from '../model';

/** Английские тексты эксперимента для тестов. */
export function createNebulaTexts(): NebulaTexts {
  return {
    fields: {
      scale: { label: 'Noise scale', hint: 'Finer clouds' },
      octaves: { label: 'Noise octaves', hint: 'More detail' },
      hue: { label: 'Hue', hint: 'Colour wheel' },
      speed: { label: 'Speed', hint: '0 is still' },
    },
    fixtures: {
      calm: { label: 'Calm' },
      storm: { label: 'Storm' },
      ember: { label: 'Embers' },
      still: { label: 'Still frame' },
    },
  };
}

export function createNebulaPreviewLabels(): NebulaPreviewLabels {
  return {
    canvas: 'Nebula',
    samples: 'Noise samples per pixel',
    reducedMotion: 'Motion is off',
    unsupported: 'WebGL is unavailable',
  };
}
