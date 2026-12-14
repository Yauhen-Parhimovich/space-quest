import type { LiveEffect } from '@modules/space-assets';

import { REST_DEPTH } from '../model';
import { LIVE_VERTEX_SHADER, packLiveEffects } from '../shader';
import type { LiveFrame, LiveImages, LiveRenderer } from './engine.types.ts';

/** Порядок текстур: номер блока = индекс в списке. */
const samplerNames = ['uRoom', 'uLayers', 'uPlateMid', 'uPlateFar'] as const;

const uniformNames = [
  ...samplerNames,
  'uView',
  'uImg',
  'uOrigin',
  'uScale',
  'uOff',
  'uTime',
  'uDust',
  'uFx',
  'uFxCount',
] as const;

type UniformName = (typeof uniformNames)[number];

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | undefined {
  const shader = gl.createShader(type);
  if (!shader) {
    return undefined;
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS) !== true) {
    gl.deleteShader(shader);
    return undefined;
  }
  return shader;
}

function linkProgram(gl: WebGLRenderingContext, fragmentSource: string): WebGLProgram | undefined {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, LIVE_VERTEX_SHADER);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertex || !fragment) {
    return undefined;
  }
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.bindAttribLocation(program, 0, 'aPos');
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  return gl.getProgramParameter(program, gl.LINK_STATUS) === true ? program : undefined;
}

function createTexture(gl: WebGLRenderingContext, upload: (target: number) => void): WebGLTexture {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  upload(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

function createImageTexture(gl: WebGLRenderingContext, image: TexImageSource): WebGLTexture {
  return createTexture(gl, (target) => {
    gl.texImage2D(target, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  });
}

/** Маска-заглушка 1×1 без слоёв (Lite): всё на дальнем плане в точке покоя — сдвига нет. */
function createFlatMask(gl: WebGLRenderingContext): WebGLTexture {
  const pixel = new Uint8Array([Math.round(REST_DEPTH * 255), 0, 0, 255]);
  return createTexture(gl, (target) => {
    gl.texImage2D(target, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
  });
}

function getUniforms(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
): Map<UniformName, WebGLUniformLocation> {
  const locations = new Map<UniformName, WebGLUniformLocation>();
  for (const name of uniformNames) {
    const location = gl.getUniformLocation(program, name);
    if (location) {
      locations.set(name, location);
    }
  }
  return locations;
}

/**
 * Рисовальщик живого фона на холсте: WebGL 1 без библиотек, один прямоугольник и фрагментный
 * шейдер сцены. Нет контекста или шейдер не собрался — `undefined` сразу, до загрузки картинок:
 * экран оставляет статичную картинку без уведомления. Кадры рисуются после `setImages`; детали с
 * разметкой загружаются в uniform один раз.
 */
export function createLiveRenderer(
  canvas: HTMLCanvasElement,
  fragmentSource: string,
  effects: readonly LiveEffect[],
): LiveRenderer | undefined {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false });
  if (!gl) {
    return undefined;
  }
  const program = linkProgram(gl, fragmentSource);
  if (!program) {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return undefined;
  }
  return startRenderer(gl, program, effects);
}

/** Буфер, текстуры и uniform собранной программы; кадр — `draw`, освобождение — `dispose`. */
function startRenderer(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
  effects: readonly LiveEffect[],
): LiveRenderer {
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  let textures: WebGLTexture[] = [];
  const uniforms = getUniforms(gl, program);
  gl.useProgram(program);
  for (const [unit, name] of samplerNames.entries()) {
    gl.uniform1i(uniforms.get(name) ?? null, unit);
  }
  const packed = packLiveEffects(effects);
  gl.uniform4fv(uniforms.get('uFx') ?? null, packed.data);
  gl.uniform1f(uniforms.get('uFxCount') ?? null, packed.count);

  function setImages(images: LiveImages): void {
    const room = createImageTexture(gl, images.room);
    const { layers } = images;
    textures = layers
      ? [
          room,
          createImageTexture(gl, layers.mask),
          createImageTexture(gl, layers.plateMid),
          createImageTexture(gl, layers.plateFar),
        ]
      : [room, createFlatMask(gl), room, room];
  }

  function draw(frame: LiveFrame): void {
    if (textures.length === 0 || gl.isContextLost()) {
      return;
    }
    gl.viewport(0, 0, frame.width, frame.height);
    for (const [unit, texture] of textures.entries()) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
    }
    gl.uniform2f(uniforms.get('uView') ?? null, frame.width, frame.height);
    gl.uniform2f(uniforms.get('uImg') ?? null, frame.imageWidth, frame.imageHeight);
    gl.uniform2f(uniforms.get('uOrigin') ?? null, frame.originX, frame.originY);
    gl.uniform1f(uniforms.get('uScale') ?? null, frame.scale);
    gl.uniform2f(uniforms.get('uOff') ?? null, frame.offset.x, frame.offset.y);
    gl.uniform1f(uniforms.get('uTime') ?? null, frame.time);
    gl.uniform1f(uniforms.get('uDust') ?? null, frame.dust ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function dispose(): void {
    for (const texture of new Set(textures)) {
      gl.deleteTexture(texture);
    }
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  return { setImages, draw, dispose };
}
