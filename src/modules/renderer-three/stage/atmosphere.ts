import { AdditiveBlending, BackSide, Color, ShaderMaterial } from 'three';

import { ATMOSPHERE_GLOW } from '../model';

const vertexShader = /* glsl */ `
varying vec3 vNormal;
varying vec3 vView;

void main() {
  vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vView = normalize(-viewPosition.xyz);
  gl_Position = projectionMatrix * viewPosition;
}
`;

const fragmentShader = /* glsl */ `
uniform vec3 uColor;
uniform float uStrength;
uniform float uPower;
varying vec3 vNormal;
varying vec3 vView;

void main() {
  // Внутренняя сторона сферы: к центру диска грань смотрит на зрителя, к краю — вбок. Ореол
  // ярче у диска планеты и гаснет к внешней границе.
  float facing = abs(dot(normalize(vNormal), normalize(vView)));
  gl_FragColor = vec4(uColor, uStrength * pow(facing, uPower));
  #include <colorspace_fragment>
}
`;

/**
 * Атмосфера планеты — ореол вокруг диска: сфера чуть больше тела рисуется изнутри и складывается
 * с фоном; яркость спадает к внешней границе (френель по внутренней стороне), поэтому края нет.
 */
export function createAtmosphereMaterial(color: string): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uColor: { value: new Color(color) },
      uStrength: { value: ATMOSPHERE_GLOW.strength },
      uPower: { value: ATMOSPHERE_GLOW.power },
    },
    transparent: true,
    blending: AdditiveBlending,
    side: BackSide,
    depthWrite: false,
  });
}
