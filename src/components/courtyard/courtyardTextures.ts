import * as THREE from 'three';

export interface ClayUniforms {
  uMix: { value: number };
  uClay: { value: THREE.Color };
}

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function toTexture(canvas: HTMLCanvasElement, repeatX = 2, repeatY = 2): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSandstoneTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#D8C8B3';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130,108,86,0.09)' : 'rgba(248,242,232,0.12)';
    ctx.fillRect((i * 47) % 256, (i * 83) % 256, 3 + (i % 5), 2);
  }
  ctx.strokeStyle = 'rgba(120,98,78,0.12)';
  ctx.lineWidth = 1;
  for (let y = 16; y < 256; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + 4, 170, y - 3, 256, y + 1);
    ctx.stroke();
  }
  return toTexture(canvas, 3, 3);
}

export function createLimePlasterTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#EDE4D6';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(185,170,150,0.14)' : 'rgba(255,252,245,0.22)';
    ctx.lineWidth = 6 + (i % 6);
    ctx.beginPath();
    ctx.arc((i * 53) % 256, (i * 71) % 256, 18 + (i % 24), 0.2, 2.2);
    ctx.stroke();
  }
  return toTexture(canvas, 2, 2);
}

export function createTerracottaTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#A65F45';
  ctx.fillRect(0, 0, 256, 256);
  const step = 64;
  ctx.strokeStyle = 'rgba(73, 55, 45, 0.35)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const shade = ((x + y) / step) % 2 === 0 ? 'rgba(255,220,190,0.06)' : 'rgba(41,25,18,0.06)';
      ctx.fillStyle = shade;
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      ctx.strokeRect(x, y, step, step);
    }
  }
  return toTexture(canvas, 5, 5);
}

export function createWalnutTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#49372D';
  ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(26,18,14,0.24)' : 'rgba(110,80,62,0.14)';
    ctx.fillRect(x, 0, 2, 256);
  }
  return toTexture(canvas, 2, 2);
}

export function createHandloomTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#E8DFCF';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 6) {
    ctx.fillStyle = i % 18 === 0 ? 'rgba(98,107,80,0.18)' : 'rgba(180,165,142,0.14)';
    ctx.fillRect(0, i, 256, 2);
    ctx.fillRect(i, 0, 2, 256);
  }
  return toTexture(canvas, 3, 3);
}

export function makeClayMaterial(
  params: THREE.MeshStandardMaterialParameters,
  uniforms: ClayUniforms,
  key: string,
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial(params);
  mat.customProgramCacheKey = () => `clay-mix-${key}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uMix = uniforms.uMix;
    shader.uniforms.uClay = uniforms.uClay;

    shader.fragmentShader =
      `uniform float uMix;\nuniform vec3 uClay;\n` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
       diffuseColor.rgb = mix(uClay, diffuseColor.rgb, uMix);`,
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <metalnessmap_fragment>',
      `#include <metalnessmap_fragment>
       metalnessFactor *= uMix;`,
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
       totalEmissiveRadiance *= uMix;`,
    );
  };
  return mat;
}
