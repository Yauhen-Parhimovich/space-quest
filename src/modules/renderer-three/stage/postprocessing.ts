import { Vector2 } from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import type { Camera, Scene, WebGLRenderer } from 'three';

import { BLOOM } from '../model';
import type { FrameRenderer, ThreeQuality } from '../model';

/**
 * Кадр с bloom и тонмаппингом (`quality.bloom`): сцена рисуется в буфер с плавающей точкой,
 * яркое выше порога `BLOOM.threshold` размывается и складывается с кадром, затем тонмаппинг
 * (`renderer.toneMapping`, его задаёт сцена) и перевод в sRGB. Без `bloom` — обычная отрисовка:
 * на `low` ни лишних проходов, ни буферов.
 */
export function createFrameRenderer(
  renderer: WebGLRenderer,
  scene: Scene,
  camera: Camera,
  quality: ThreeQuality,
): FrameRenderer {
  if (!quality.bloom) {
    return {
      render: () => renderer.render(scene, camera),
      setSize: (width, height) => renderer.setSize(width, height, false),
      dispose: () => {},
    };
  }
  const composer = new EffectComposer(renderer);
  const bloom = new UnrealBloomPass(
    new Vector2(1, 1),
    BLOOM.strength,
    BLOOM.radius,
    BLOOM.threshold,
  );
  const output = new OutputPass();
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(bloom);
  composer.addPass(output);
  return {
    render: () => composer.render(),
    setSize: (width, height) => {
      renderer.setSize(width, height, false);
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(width, height);
    },
    dispose: () => {
      bloom.dispose();
      output.dispose();
      composer.dispose();
    },
  };
}
