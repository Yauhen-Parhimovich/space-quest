import type { Locale } from '@modules/content';
import type { ExperimentPresentation } from '@modules/lab';
import type { NebulaPreviewLabels, NebulaTexts } from '@modules/shader-nebula';

/** Тексты песочницы «Шейдер-туманность»; типизированы контрактом модуля. */
export const NEBULA_TEXTS: Readonly<Record<Locale, NebulaTexts>> = {
  ru: {
    fields: {
      scale: { label: 'Масштаб шума', hint: 'Больше — мельче облака' },
      octaves: { label: 'Октавы шума', hint: 'Каждая добавляет детали и работу видеокарте' },
      hue: { label: 'Оттенок, °', hint: 'Угол на цветовом круге' },
      speed: { label: 'Скорость', hint: '0 — кадр неподвижен' },
    },
    fixtures: {
      calm: { label: 'Спокойная' },
      storm: { label: 'Буря', description: 'Мелкий шум, все октавы и быстрое течение.' },
      ember: { label: 'Угли', description: 'Тёплый оттенок, на одну октаву меньше.' },
      still: { label: 'Стоп-кадр', description: 'Скорость 0: кадры не перерисовываются.' },
    },
  },
  en: {
    fields: {
      scale: { label: 'Noise scale', hint: 'Higher means finer clouds' },
      octaves: { label: 'Noise octaves', hint: 'Each one adds detail and GPU work' },
      hue: { label: 'Hue, °', hint: 'Angle on the colour wheel' },
      speed: { label: 'Speed', hint: '0 keeps the frame still' },
    },
    fixtures: {
      calm: { label: 'Calm' },
      storm: { label: 'Storm', description: 'Fine noise, every octave and a fast flow.' },
      ember: { label: 'Embers', description: 'A warm hue with one octave less.' },
      still: { label: 'Still frame', description: 'Speed 0: frames are not redrawn.' },
    },
  },
};

export const NEBULA_PREVIEW_LABELS: Readonly<Record<Locale, NebulaPreviewLabels>> = {
  ru: {
    canvas: 'Процедурная туманность: облака газа на фоне звёзд',
    samples: 'Обращений к шуму на пиксель',
    reducedMotion:
      'В системе включено уменьшение движения, поэтому кадр неподвижен. Остальные параметры работают.',
    unsupported: 'WebGL недоступен в этом браузере. Код шейдера — на вкладке «Код».',
  },
  en: {
    canvas: 'A procedural nebula: clouds of gas against the stars',
    samples: 'Noise samples per pixel',
    reducedMotion:
      'Your system asks for reduced motion, so the frame stays still. Other parameters work.',
    unsupported: 'WebGL is unavailable in this browser. The shader is on the “Code” tab.',
  },
};

/** Тексты воркспейса; `sources` добавляет обвязка: код берётся из самого модуля. */
export const NEBULA_PRESENTATION: Readonly<
  Record<Locale, Omit<ExperimentPresentation, 'sources'>>
> = {
  ru: {
    title: 'Шейдер-туманность',
    task: 'Соберите свою туманность: меняйте шум, цвет и скорость и следите за ценой кадра.',
    story: [
      'Картинки здесь нет: цвет каждого пикселя считает фрагментный шейдер. Несколько слоёв шума складываются в облака, а тот же шум сдвигает координаты — отсюда завихрения.',
      'Библиотек нет: один прямоугольник, WebGL и несколько параметров. Кадры рисуются, только пока туманность движется и вкладка видна.',
      'Шейдер подготовлен с помощью ИИ. Это демонстрация приёма, а не заявка на экспертизу в 3D-графике.',
    ],
  },
  en: {
    title: 'Shader Nebula',
    task: 'Shape your own nebula: change the noise, colour and speed and watch the cost of a frame.',
    story: [
      'There is no image here: a fragment shader computes the colour of every pixel. Layers of noise add up to clouds, and the same noise shifts the coordinates, which makes the swirls.',
      'No libraries: one rectangle, WebGL and a few parameters. Frames are drawn only while the nebula moves and the tab is visible.',
      'The shader was prepared with AI assistance. It demonstrates a technique and does not claim 3D graphics expertise.',
    ],
  },
};
