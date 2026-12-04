import {
  AMBIENT_FILTER_HZ,
  AMBIENT_GAIN,
  AMBIENT_LFO_DEPTH_HZ,
  AMBIENT_LFO_HZ,
  AMBIENT_TONES,
  CUE_RECIPES,
  TONE_ATTACK_S,
  TONE_SILENCE,
  VOLUME_RAMP_S,
} from './audio.constants.ts';
import type { SoundCue } from './audio.enums.ts';
import type { SoundBank, SoundVolumes, ToneRecipe } from './audio.types.ts';

/**
 * Процедурный звуковой банк на Web Audio (GDD §8): без файлов и лицензий. Модуль грузится лениво,
 * только после включения звука; без Web Audio банк молчит.
 */
export function createSynthBank(): SoundBank {
  const context = createContext();
  if (context === undefined) {
    return createSilentBank();
  }
  const audio = context;

  const fxBus = audio.createGain();
  const musicBus = audio.createGain();
  fxBus.gain.value = 0;
  musicBus.gain.value = 0;
  fxBus.connect(audio.destination);
  musicBus.connect(audio.destination);

  let volumes: SoundVolumes = { fx: 0, music: 0 };
  let ambientStarted = false;
  let running = false;

  function rampTo(param: AudioParam, value: number): void {
    param.cancelScheduledValues(audio.currentTime);
    param.setTargetAtTime(value, audio.currentTime, VOLUME_RAMP_S / 3);
  }

  function applyVolumes(): void {
    rampTo(fxBus.gain, running ? volumes.fx : 0);
    rampTo(musicBus.gain, running ? volumes.music : 0);
  }

  /** Дрон: тоны под низкочастотным фильтром, срез которого медленно колеблется. */
  function startAmbient(): void {
    if (ambientStarted) {
      return;
    }
    ambientStarted = true;
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = AMBIENT_FILTER_HZ;
    const level = audio.createGain();
    level.gain.value = AMBIENT_GAIN;
    filter.connect(level).connect(musicBus);

    const lfo = audio.createOscillator();
    const depth = audio.createGain();
    lfo.frequency.value = AMBIENT_LFO_HZ;
    depth.gain.value = AMBIENT_LFO_DEPTH_HZ;
    lfo.connect(depth).connect(filter.frequency);
    lfo.start();

    for (const frequency of AMBIENT_TONES) {
      const tone = audio.createOscillator();
      tone.type = 'sawtooth';
      tone.frequency.value = frequency;
      tone.connect(filter);
      tone.start();
    }
  }

  function playTone(tone: ToneRecipe): void {
    const begin = audio.currentTime + tone.delay;
    const end = begin + tone.duration;
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    oscillator.type = tone.wave;
    oscillator.frequency.setValueAtTime(tone.frequency, begin);
    if (tone.glideTo !== undefined) {
      oscillator.frequency.exponentialRampToValueAtTime(tone.glideTo, end);
    }
    envelope.gain.setValueAtTime(TONE_SILENCE, begin);
    envelope.gain.exponentialRampToValueAtTime(tone.gain, begin + TONE_ATTACK_S);
    envelope.gain.exponentialRampToValueAtTime(TONE_SILENCE, end);
    oscillator.connect(envelope).connect(fxBus);
    oscillator.start(begin);
    oscillator.stop(end);
  }

  async function startOutput(): Promise<void> {
    running = true;
    await audio.resume();
    startAmbient();
    applyVolumes();
  }

  async function stopOutput(): Promise<void> {
    running = false;
    applyVolumes();
    await audio.suspend();
  }

  function play(cue: SoundCue): void {
    if (!running) {
      return;
    }
    for (const tone of CUE_RECIPES[cue]) {
      playTone(tone);
    }
  }

  function setVolumes(next: SoundVolumes): void {
    volumes = next;
    applyVolumes();
  }

  return { start: startOutput, stop: stopOutput, play, setVolumes };
}

function createContext(): AudioContext | undefined {
  try {
    return typeof AudioContext === 'function' ? new AudioContext() : undefined;
  } catch {
    return undefined;
  }
}

/** Нет Web Audio — звука нет, остальная игра работает. */
function createSilentBank(): SoundBank {
  return { start: resolveSilently, stop: resolveSilently, play: ignore, setVolumes: ignore };
}

async function resolveSilently(): Promise<void> {
  // Нечего запускать и останавливать.
}

function ignore(): void {
  // Нечего проигрывать.
}
