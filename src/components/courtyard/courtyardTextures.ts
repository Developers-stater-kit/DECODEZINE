import * as THREE from 'three';

export interface ClayUniforms {
  uMix: { value: number };
  uClay: { value: THREE.Color };
}

function makeCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function toTexture(
  canvas: HTMLCanvasElement,
  repeatX = 2,
  repeatY = 2,
  isColor = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  return tex;
}

// Deterministic pseudo-random helper so textures never flicker or vary randomly
function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function createSandstoneTexture(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [cCanvas, cCtx] = makeCanvas(size);
  const [bCanvas, bCtx] = makeCanvas(size);

  cCtx.fillStyle = '#D5C3AA';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Layered stone bedding strata
  for (let y = 0; y < size; y += 18) {
    const shade = hash(y * 0.37);
    cCtx.fillStyle =
      shade > 0.5 ? `rgba(145, 118, 88, ${0.04 + shade * 0.06})` : `rgba(254, 238, 212, ${0.05 + (1 - shade) * 0.05})`;
    cCtx.fillRect(0, y, size, 12 + shade * 14);

    bCtx.fillStyle = shade > 0.5 ? 'rgba(95,95,95,0.16)' : 'rgba(165,165,165,0.14)';
    bCtx.fillRect(0, y, size, 10 + shade * 12);
  }

  // Sedimentary mineral veins
  for (let i = 0; i < 24; i++) {
    const y0 = (i / 24) * size;
    cCtx.strokeStyle = i % 2 === 0 ? 'rgba(118, 92, 66, 0.14)' : 'rgba(252, 236, 210, 0.14)';
    cCtx.lineWidth = 1 + hash(i * 3.1) * 1.4;
    cCtx.beginPath();
    cCtx.moveTo(0, y0);
    cCtx.bezierCurveTo(
      size * 0.33,
      y0 + (hash(i + 1) - 0.5) * 18,
      size * 0.66,
      y0 + (hash(i + 5) - 0.5) * 18,
      size,
      y0,
    );
    cCtx.stroke();

    bCtx.strokeStyle = i % 2 === 0 ? 'rgba(70,70,70,0.22)' : 'rgba(195,195,195,0.18)';
    bCtx.lineWidth = 1.2;
    bCtx.beginPath();
    bCtx.moveTo(0, y0);
    bCtx.bezierCurveTo(
      size * 0.33,
      y0 + (hash(i + 1) - 0.5) * 18,
      size * 0.66,
      y0 + (hash(i + 5) - 0.5) * 18,
      size,
      y0,
    );
    bCtx.stroke();
  }

  // Subtle chiseled stone pores / grit
  for (let i = 0; i < 2600; i++) {
    const x = hash(i * 1.7) * size;
    const y = hash(i * 2.9 + 11) * size;
    const w = 1 + hash(i * 4.3) * 4;
    const h = 1 + hash(i * 5.1) * 2.2;
    const dark = i % 2 === 0;
    cCtx.fillStyle = dark ? 'rgba(102, 79, 58, 0.085)' : 'rgba(255, 244, 224, 0.09)';
    cCtx.fillRect(x, y, w, h);
    bCtx.fillStyle = dark ? 'rgba(65,65,65,0.22)' : 'rgba(205,205,205,0.18)';
    bCtx.fillRect(x, y, w, h);
  }

  // Subtle ashlar stone slab seams
  cCtx.strokeStyle = 'rgba(105, 84, 62, 0.16)';
  cCtx.lineWidth = 1.5;
  bCtx.strokeStyle = 'rgba(40,40,40,0.45)';
  bCtx.lineWidth = 2;
  for (let y = 0; y < size; y += 128) {
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(size, y);
    cCtx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(size, y);
    bCtx.stroke();
    const offset = (y / 128) % 2 === 0 ? 0 : 128;
    for (let x = offset; x < size; x += 256) {
      cCtx.beginPath();
      cCtx.moveTo(x, y);
      cCtx.lineTo(x, y + 128);
      cCtx.stroke();
      bCtx.beginPath();
      bCtx.moveTo(x, y);
      bCtx.lineTo(x, y + 128);
      bCtx.stroke();
    }
  }

  return {
    map: toTexture(cCanvas, 2.5, 2.5, true),
    bumpMap: toTexture(bCanvas, 2.5, 2.5, false),
  };
}

export function createLimePlasterTexture(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [cCanvas, cCtx] = makeCanvas(size);
  const [bCanvas, bCtx] = makeCanvas(size);

  cCtx.fillStyle = '#EAE0D0';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Soft tonal clouds (hand-applied limewash patina)
  for (let i = 0; i < 42; i++) {
    const cx = hash(i * 3.7) * size;
    const cy = hash(i * 5.3 + 4) * size;
    const r = 45 + hash(i * 7.1) * 90;
    const grad = cCtx.createRadialGradient(cx, cy, 4, cx, cy, r);
    const warm = i % 2 === 0;
    grad.addColorStop(0, warm ? 'rgba(254, 238, 214, 0.14)' : 'rgba(176, 152, 126, 0.11)');
    grad.addColorStop(1, 'rgba(234, 224, 208, 0)');
    cCtx.fillStyle = grad;
    cCtx.beginPath();
    cCtx.arc(cx, cy, r, 0, Math.PI * 2);
    cCtx.fill();

    const bGrad = bCtx.createRadialGradient(cx, cy, 4, cx, cy, r);
    bGrad.addColorStop(0, warm ? 'rgba(165,165,165,0.2)' : 'rgba(95,95,95,0.18)');
    bGrad.addColorStop(1, 'rgba(128,128,128,0)');
    bCtx.fillStyle = bGrad;
    bCtx.beginPath();
    bCtx.arc(cx, cy, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Hand-trowel arcs
  for (let i = 0; i < 120; i++) {
    const x = hash(i * 2.1 + 7) * size;
    const y = hash(i * 4.7 + 3) * size;
    const radius = 22 + hash(i * 6.3) * 44;
    const a0 = hash(i * 8.1) * Math.PI * 2;
    const a1 = a0 + 0.8 + hash(i * 9.3) * 1.1;
    cCtx.strokeStyle = i % 2 === 0 ? 'rgba(162, 140, 114, 0.1)' : 'rgba(255, 248, 236, 0.16)';
    cCtx.lineWidth = 4 + hash(i * 1.9) * 8;
    cCtx.beginPath();
    cCtx.arc(x, y, radius, a0, a1);
    cCtx.stroke();

    bCtx.strokeStyle = i % 2 === 0 ? 'rgba(92,92,92,0.18)' : 'rgba(182,182,182,0.18)';
    bCtx.lineWidth = 5 + hash(i * 1.9) * 7;
    bCtx.beginPath();
    bCtx.arc(x, y, radius, a0, a1);
    bCtx.stroke();
  }

  // Fine mineral grain
  for (let i = 0; i < 1800; i++) {
    const x = hash(i * 11.3) * size;
    const y = hash(i * 13.7) * size;
    cCtx.fillStyle = i % 2 === 0 ? 'rgba(120,100,82,0.045)' : 'rgba(255,250,240,0.06)';
    cCtx.fillRect(x, y, 2, 2);
  }

  return {
    map: toTexture(cCanvas, 2, 2, true),
    bumpMap: toTexture(bCanvas, 2, 2, false),
  };
}

export function createTerracottaTexture(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [cCanvas, cCtx] = makeCanvas(size);
  const [bCanvas, bCtx] = makeCanvas(size);

  cCtx.fillStyle = '#9E5A3E';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#969696';
  bCtx.fillRect(0, 0, size, size);

  const step = 64;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const n = hash(x * 0.13 + y * 0.37);
      const r = Math.round(150 + n * 28);
      const g = Math.round(82 + n * 20);
      const b = Math.round(56 + n * 16);
      cCtx.fillStyle = `rgb(${r},${g},${b})`;
      cCtx.fillRect(x + 2.5, y + 2.5, step - 5, step - 5);

      const bv = Math.round(145 + n * 28);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x + 3, y + 3, step - 6, step - 6);

      // Subtle bevel edge highlight on each tile
      cCtx.strokeStyle = 'rgba(255, 224, 194, 0.1)';
      cCtx.lineWidth = 1.5;
      cCtx.strokeRect(x + 3.5, y + 3.5, step - 7, step - 7);

      // Recessed mortar grout
      cCtx.strokeStyle = 'rgba(66, 48, 36, 0.55)';
      cCtx.lineWidth = 4;
      cCtx.strokeRect(x, y, step, step);
      bCtx.strokeStyle = '#282828';
      bCtx.lineWidth = 5;
      bCtx.strokeRect(x, y, step, step);
    }
  }

  return {
    map: toTexture(cCanvas, 4, 4, true),
    bumpMap: toTexture(bCanvas, 4, 4, false),
  };
}

export function createWalnutTexture(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [cCanvas, cCtx] = makeCanvas(size);
  const [bCanvas, bCtx] = makeCanvas(size);

  cCtx.fillStyle = '#533B2C';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let x = 0; x < size; x += 2) {
    const n = hash(x * 0.43);
    const dark = x % 6 === 0 || n > 0.7;
    cCtx.fillStyle = dark
      ? `rgba(34, 22, 15, ${0.14 + n * 0.18})`
      : `rgba(146, 106, 74, ${0.08 + n * 0.14})`;
    cCtx.fillRect(x, 0, 1.8 + n * 1.5, size);

    bCtx.fillStyle = dark ? 'rgba(80,80,80,0.32)' : 'rgba(170,170,170,0.2)';
    bCtx.fillRect(x, 0, 1.5 + n, size);
  }

  // Slight organic wave fibers
  for (let i = 0; i < 20; i++) {
    const x0 = hash(i * 6.1) * size;
    cCtx.strokeStyle = i % 2 === 0 ? 'rgba(28,18,12,0.2)' : 'rgba(187,145,100,0.12)';
    cCtx.lineWidth = 2;
    cCtx.beginPath();
    cCtx.moveTo(x0, 0);
    cCtx.bezierCurveTo(x0 + 12, size * 0.35, x0 - 10, size * 0.65, x0 + 4, size);
    cCtx.stroke();
  }

  return {
    map: toTexture(cCanvas, 1.5, 2, true),
    bumpMap: toTexture(bCanvas, 1.5, 2, false),
  };
}

export function createHandloomTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);
  ctx.fillStyle = '#E8DFCF';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < size; i += 6) {
    ctx.fillStyle = i % 18 === 0 ? 'rgba(98,107,80,0.2)' : 'rgba(175,152,126,0.16)';
    ctx.fillRect(0, i, size, 2);
    ctx.fillRect(i, 0, 2, size);
  }
  return toTexture(canvas, 3, 3, true);
}

/** Lightweight procedural IBL environment map (zero external HDR fetch). */
export function createCourtyardEnvMap(
  gl: THREE.WebGLRenderer,
  isEvening: boolean,
): THREE.Texture {
  const [canvas, ctx] = makeCanvas(256);
  const w = canvas.width;
  const h = canvas.height;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  if (isEvening) {
    grad.addColorStop(0.0, '#6B5A4C');
    grad.addColorStop(0.38, '#9D7B57');
    grad.addColorStop(0.55, '#3E332B');
    grad.addColorStop(1.0, '#1B1714');
  } else {
    grad.addColorStop(0.0, '#F5E7D2');
    grad.addColorStop(0.42, '#FFE8C7');
    grad.addColorStop(0.56, '#A68E73');
    grad.addColorStop(1.0, '#695747');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft warm key highlight patch (helps brass & walnut catch directional sheen)
  const key = ctx.createRadialGradient(w * 0.28, h * 0.32, 6, w * 0.28, h * 0.32, w * 0.32);
  key.addColorStop(0, isEvening ? 'rgba(254, 218, 168, 0.92)' : 'rgba(255, 246, 224, 0.95)');
  key.addColorStop(1, 'rgba(254, 218, 168, 0)');
  ctx.fillStyle = key;
  ctx.fillRect(0, 0, w, h);

  // Soft cool sky fill opposite side
  const fill = ctx.createRadialGradient(w * 0.78, h * 0.28, 6, w * 0.78, h * 0.28, w * 0.28);
  fill.addColorStop(0, isEvening ? 'rgba(176, 184, 200, 0.42)' : 'rgba(220, 232, 245, 0.5)');
  fill.addColorStop(1, 'rgba(176, 184, 200, 0)');
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, w, h);

  const equirect = new THREE.CanvasTexture(canvas);
  equirect.mapping = THREE.EquirectangularReflectionMapping;
  equirect.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(gl);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(equirect);
  equirect.dispose();
  pmrem.dispose();
  return envRT.texture;
}

export function makeClayMaterial(
  params: THREE.MeshStandardMaterialParameters,
  uniforms: ClayUniforms,
  key: string,
  clayTint?: string,
  clayFloor = 0.28,
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial(params);
  const tintColor = new THREE.Color(clayTint ?? '#D6C7B3');
  const floorVal = clayFloor;

  mat.customProgramCacheKey = () => `clay-mix-v2-${key}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uMix = uniforms.uMix;
    shader.uniforms.uClayTint = { value: tintColor };
    shader.uniforms.uClayFloor = { value: floorVal };

    shader.fragmentShader =
      `uniform float uMix;\nuniform vec3 uClayTint;\nuniform float uClayFloor;\n` +
      shader.fragmentShader;

    // Keep subtle tonal architectural separation even before full material bloom
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
       float matBlend = mix(uClayFloor, 1.0, uMix);
       diffuseColor.rgb = mix(uClayTint, diffuseColor.rgb, matBlend);`,
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <metalnessmap_fragment>',
      `#include <metalnessmap_fragment>
       metalnessFactor *= mix(0.08, 1.0, uMix);`,
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
       totalEmissiveRadiance *= uMix;`,
    );
  };
  return mat;
}
