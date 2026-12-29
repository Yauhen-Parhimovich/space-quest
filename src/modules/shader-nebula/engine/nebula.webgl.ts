import { linkProgram } from '@shared/webgl';

import { NEBULA_FRAGMENT_SHADER, NEBULA_VERTEX_SHADER } from '../shader';
import type { NebulaFrame } from '../model';
import type { NebulaRenderer } from './engine.types.ts';

/**
 * Рисовальщик туманности: WebGL 1 без библиотек, один прямоугольник и фрагментный шейдер.
 * `undefined` — нет WebGL или шейдер не собрался.
 */
export function createNebulaRenderer(canvas: HTMLCanvasElement): NebulaRenderer | undefined {
  const context = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false });
  if (!context) {
    return undefined;
  }
  const gl = context;
  const program = linkProgram(gl, NEBULA_VERTEX_SHADER, NEBULA_FRAGMENT_SHADER);
  if (!program) {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return undefined;
  }

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.useProgram(program);

  const uniforms = {
    view: gl.getUniformLocation(program, 'uView'),
    phase: gl.getUniformLocation(program, 'uPhase'),
    scale: gl.getUniformLocation(program, 'uScale'),
    octaves: gl.getUniformLocation(program, 'uOctaves'),
    gas: gl.getUniformLocation(program, 'uGas'),
    core: gl.getUniformLocation(program, 'uCore'),
  };

  function draw({ width, height, phase, output }: NebulaFrame): void {
    if (gl.isContextLost()) {
      return;
    }
    gl.viewport(0, 0, width, height);
    gl.uniform2f(uniforms.view, width, height);
    gl.uniform1f(uniforms.phase, phase);
    gl.uniform1f(uniforms.scale, output.scale);
    gl.uniform1f(uniforms.octaves, output.octaves);
    gl.uniform3f(uniforms.gas, ...output.gas);
    gl.uniform3f(uniforms.core, ...output.core);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function dispose(): void {
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program ?? null);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  return { draw, dispose };
}
