'use client';

import React, { memo, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { ThemeMode } from '@/utils/theme-tokens';
import { buildCourtyardAssets } from './courtyardAssets';
import { createCourtyardEnvMap } from './courtyardTextures';

interface CourtyardSceneProps {
  progRef: React.MutableRefObject<{ v: number }>;
  theme: ThemeMode;
  isMobile: boolean;
  invalidateRef: React.MutableRefObject<() => void>;
}

interface Keyframe {
  p: number;
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
}

const KEYFRAMES: Keyframe[] = [
  { p: 0.0, pos: [17, 18.5, 17], look: [-0.8, 0.2, 0], fov: 28 },
  { p: 0.16, pos: [18.5, 14.2, 12.2], look: [-0.8, 0.65, 0], fov: 28 },
  { p: 0.33, pos: [13.8, 11.8, 16.5], look: [-0.7, 1.0, 0], fov: 30 },
  { p: 0.5, pos: [11.2, 8.8, 14.8], look: [-0.9, 1.2, -0.2], fov: 32 },
  { p: 0.66, pos: [8.4, 5.4, 11.0], look: [-1.25, 1.25, -0.5], fov: 37 },
  { p: 0.8, pos: [5.4, 2.95, 7.5], look: [-1.65, 1.35, -0.95], fov: 42 },
  { p: 0.92, pos: [3.2, 1.72, 4.9], look: [-2.3, 1.4, -1.1], fov: 48 },
  { p: 1.0, pos: [2.4, 1.56, 3.8], look: [-2.6, 1.42, -1.15], fov: 50 },
];

// Theme color endpoints for zero-hitch 3D crossfade matching CSS transitions
const DAY_HEMI_SKY = new THREE.Color('#FAF0E2');
const EVE_HEMI_SKY = new THREE.Color('#9A8876');
const DAY_HEMI_GND = new THREE.Color('#967F67');
const EVE_HEMI_GND = new THREE.Color('#332820');
const DAY_SUN_COL = new THREE.Color('#FFE3BC');
const EVE_SUN_COL = new THREE.Color('#F2D2A8');
const DAY_RIM_COL = new THREE.Color('#FFF4E4');
const EVE_RIM_COL = new THREE.Color('#C7B8A8');
const DAY_BOUNCE_COL = new THREE.Color('#FFEED6');
const EVE_BOUNCE_COL = new THREE.Color('#F0BE82');
const DAY_FOG_COL = new THREE.Color('#E6DCCD');
const EVE_FOG_COL = new THREE.Color('#1C1A18');
const DAY_EDGE_COL = new THREE.Color('#5E4636');
const EVE_EDGE_COL = new THREE.Color('#BB9A6C');

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / Math.max(0.0001, b - a));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function easeOutSoftBack(t: number): number {
  const c1 = 0.85;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function CourtyardWorld({ progRef, theme, isMobile, invalidateRef }: CourtyardSceneProps) {
  const { camera, gl, invalidate, scene } = useThree();
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const rimRef = useRef<THREE.DirectionalLight>(null);
  const bounceRef = useRef<THREE.PointLight>(null);
  const fogRef = useRef<THREE.Fog | null>(null);

  const envCacheRef = useRef<{ day: THREE.Texture; evening: THREE.Texture } | null>(null);
  const themeMixRef = useRef(theme === 'evening' ? 1 : 0);
  const themeTargetRef = useRef(theme === 'evening' ? 1 : 0);
  const lastJaaliPRef = useRef(-1);

  useEffect(() => {
    invalidateRef.current = invalidate;
  }, [invalidate, invalidateRef]);

  const camCurves = useMemo(() => {
    const posCurve = new THREE.CatmullRomCurve3(
      KEYFRAMES.map((k) => new THREE.Vector3(...k.pos)),
      false,
      'centripetal',
    );
    const lookCurve = new THREE.CatmullRomCurve3(
      KEYFRAMES.map((k) => new THREE.Vector3(...k.look)),
      false,
      'centripetal',
    );
    return { posCurve, lookCurve };
  }, []);

  const assets = useMemo(() => buildCourtyardAssets(isMobile), [isMobile]);

  useEffect(() => {
    return () => assets.dispose();
  }, [assets]);

  // Build & cache BOTH procedural IBL cubemaps once so theme toggles never stall the main thread
  useEffect(() => {
    const dayEnv = createCourtyardEnvMap(gl, false);
    const eveningEnv = createCourtyardEnvMap(gl, true);
    envCacheRef.current = { day: dayEnv, evening: eveningEnv };

    const fog = new THREE.Fog(theme === 'evening' ? EVE_FOG_COL : DAY_FOG_COL, 36, 74);
    fogRef.current = fog;
    scene.fog = fog;
    scene.environment = theme === 'evening' ? eveningEnv : dayEnv;
    invalidate();

    return () => {
      scene.environment = null;
      scene.fog = null;
      fogRef.current = null;
      dayEnv.dispose();
      eveningEnv.dispose();
      envCacheRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene]);

  // Instant cache swap + smooth lighting lerp on theme switch
  useEffect(() => {
    themeTargetRef.current = theme === 'evening' ? 1 : 0;
    const cache = envCacheRef.current;
    if (cache) {
      scene.environment = theme === 'evening' ? cache.evening : cache.day;
    }
    invalidate();
  }, [invalidate, scene, theme]);

  const tempObj = useMemo(() => new THREE.Object3D(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const p = clamp01(progRef.current.v);

    // Smoothly interpolate theme mix (0 = day, 1 = evening) in sync with CSS 0.6s transition
    const dt = Math.min(0.05, delta);
    const prevMix = themeMixRef.current;
    const targetMix = themeTargetRef.current;
    let eveningAmt = prevMix;
    if (Math.abs(targetMix - prevMix) > 0.003) {
      eveningAmt = THREE.MathUtils.lerp(prevMix, targetMix, 1 - Math.exp(-dt * 8.5));
      if (Math.abs(targetMix - eveningAmt) <= 0.003) eveningAmt = targetMix;
      themeMixRef.current = eveningAmt;
      // Request another frame until the crossfade settles completely
      invalidate();
    } else {
      eveningAmt = targetMix;
      themeMixRef.current = targetMix;
    }

    gl.toneMappingExposure = THREE.MathUtils.lerp(1.06, 1.28, eveningAmt);
    assets.edgeMat.color.copy(DAY_EDGE_COL).lerp(EVE_EDGE_COL, eveningAmt);
    if (fogRef.current) {
      fogRef.current.color.copy(DAY_FOG_COL).lerp(EVE_FOG_COL, eveningAmt);
    }
    if (hemiRef.current) {
      hemiRef.current.color.copy(DAY_HEMI_SKY).lerp(EVE_HEMI_SKY, eveningAmt);
      hemiRef.current.groundColor.copy(DAY_HEMI_GND).lerp(EVE_HEMI_GND, eveningAmt);
      hemiRef.current.intensity = THREE.MathUtils.lerp(1.18, 1.05, eveningAmt);
    }
    if (rimRef.current) {
      rimRef.current.color.copy(DAY_RIM_COL).lerp(EVE_RIM_COL, eveningAmt);
      rimRef.current.intensity = THREE.MathUtils.lerp(0.68, 0.72, eveningAmt);
    }
    if (bounceRef.current) {
      bounceRef.current.color.copy(DAY_BOUNCE_COL).lerp(EVE_BOUNCE_COL, eveningAmt);
      bounceRef.current.intensity = THREE.MathUtils.lerp(2.6, 4.4, eveningAmt);
    }

    (assets.grid.material as THREE.LineBasicMaterial).opacity = Math.max(0.06, 0.48 - p * 0.4);

    // Stage 01: Plinth & courtyard stone curb settle smoothly
    const plinthT = easeOutCubic(seg(p, 0.01, 0.12));
    assets.plinth.scale.y = Math.max(0.001, plinthT);
    const curbT = easeOutCubic(seg(p, 0.07, 0.16));
    assets.courtCurb.visible = p >= 0.05;
    assets.courtCurb.scale.y = Math.max(0.001, curbT);

    // Stage 02: Masonry walls, jaali surround frame & crafted columns rise in radial rhythm
    assets.backWall.scale.y = Math.max(0.001, easeOutQuart(seg(p, 0.12, 0.24)));
    assets.leftWall.scale.y = Math.max(0.001, easeOutQuart(seg(p, 0.15, 0.27)));
    assets.jaaliFrame.scale.y = Math.max(0.001, easeOutQuart(seg(p, 0.16, 0.28)));
    assets.parapet.scale.y = Math.max(0.001, easeOutQuart(seg(p, 0.19, 0.29)));
    assets.columns.forEach((col, idx) => {
      const start = 0.17 + idx * 0.013;
      const t = easeOutQuart(seg(p, start, start + 0.11));
      col.visible = t > 0.005;
      col.scale.y = Math.max(0.001, t);
    });

    // Stage 03: Staggered timber beams/rafters first, then roof slabs & chajja eaves settle on top
    const beamT = easeOutCubic(seg(p, 0.29, 0.42));
    assets.beamGroup.visible = p >= 0.27;
    assets.beamGroup.position.y = (1 - beamT) * 4.2;

    const roofT = easeOutQuart(seg(p, 0.35, 0.49));
    assets.roofGroup.visible = p >= 0.33;
    assets.roofGroup.position.y = (1 - roofT) * 5.8;

    // Stage 04: Jaali lattice — ONLY upload instanceMatrix when progress is inside its animation window
    const clampedJaaliP = Math.max(0.47, Math.min(0.63, p));
    if (lastJaaliPRef.current !== clampedJaaliP) {
      lastJaaliPRef.current = clampedJaaliP;
      const jCount = assets.jaaliTransforms.length;
      assets.jaaliTransforms.forEach((item, idx) => {
        const waveStart = 0.48 + (idx / Math.max(1, jCount)) * 0.09;
        const t = easeOutCubic(seg(p, waveStart, waveStart + 0.045));
        tempObj.position.set(item.pos[0], item.pos[1], item.pos[2]);
        tempObj.rotation.set(0, 0, item.rotZ);
        tempObj.scale.set(Math.max(0.001, item.len * t), t, t);
        tempObj.updateMatrix();
        assets.jaaliMesh.setMatrixAt(idx, tempObj.matrix);
      });
      assets.jaaliMesh.instanceMatrix.needsUpdate = true;
    }

    // Dynamic jaali light sweep smoothly blended across Day & Evening
    if (sunRef.current) {
      const sunT = easeInOut(seg(p, 0.48, 0.68));
      const dayX = THREE.MathUtils.lerp(8, -13, sunT);
      const dayY = THREE.MathUtils.lerp(20, 8.5, sunT);
      const dayZ = THREE.MathUtils.lerp(9, 5, sunT);
      const eveX = THREE.MathUtils.lerp(11, -13, sunT);
      const eveY = THREE.MathUtils.lerp(17, 7.5, sunT);
      const eveZ = THREE.MathUtils.lerp(-9, 6, sunT);

      sunRef.current.position.set(
        THREE.MathUtils.lerp(dayX, eveX, eveningAmt),
        THREE.MathUtils.lerp(dayY, eveY, eveningAmt),
        THREE.MathUtils.lerp(dayZ, eveZ, eveningAmt),
      );
      sunRef.current.color.copy(DAY_SUN_COL).lerp(EVE_SUN_COL, eveningAmt);
      sunRef.current.intensity = THREE.MathUtils.lerp(3.15, 2.2, eveningAmt);
    }

    // Stage 05: Smoothly bloom from tonal maquette to full material richness
    const mixT = easeInOut(seg(p, 0.6, 0.76));
    assets.uniforms.uMix.value = mixT;
    assets.edgeMat.opacity = Math.max(0.03, 0.42 * (1 - mixT * 0.88));

    // Crafted furniture drops in with gentle staggered settle & subtle bounce
    assets.furniturePieces.forEach((piece, idx) => {
      const start = 0.66 + idx * 0.013;
      const rawT = seg(p, start, start + 0.095);
      const t = easeOutSoftBack(rawT);
      piece.group.visible = rawT > 0.01;
      piece.group.scale.setScalar(THREE.MathUtils.lerp(0.68, 1, Math.min(1.04, t)));
      piece.group.position.y = piece.targetY + (1 - Math.min(1, easeOutCubic(rawT))) * 0.72;
    });

    // Warm lanterns begin glowing softly as light sweeps through the jaali
    const lampT = easeInOut(seg(p, 0.56, 0.86));
    assets.mLanternGlow.emissiveIntensity = THREE.MathUtils.lerp(1.0, 3.3, eveningAmt) * lampT;
    const lTarget = THREE.MathUtils.lerp(1.6, 8.0, eveningAmt) * lampT;
    assets.lanternLights.forEach((l) => {
      l.intensity = lTarget;
    });

    // Camera glides smoothly along centripetal spline
    let segIdx = 0;
    for (let i = 0; i < KEYFRAMES.length - 1; i++) {
      if (p >= KEYFRAMES[i].p) segIdx = i;
    }
    const k0 = KEYFRAMES[segIdx];
    const k1 = KEYFRAMES[Math.min(KEYFRAMES.length - 1, segIdx + 1)];
    const localT = easeInOut(seg(p, k0.p, k1.p));
    const curveU = clamp01((segIdx + localT) / (KEYFRAMES.length - 1));

    camCurves.posCurve.getPoint(curveU, camera.position);
    camCurves.lookCurve.getPoint(curveU, lookTarget);

    let fov = THREE.MathUtils.lerp(k0.fov, k1.fov, localT);
    if (isMobile) {
      camera.position.multiplyScalar(THREE.MathUtils.lerp(1.42, 1, seg(p, 0, 0.85)));
      fov += 10;
    }

    if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(lookTarget);
  });

  return (
    <group>
      <hemisphereLight ref={hemiRef} args={['#FAF0E2', '#967F67', 1.18]} />
      {/* Key sun / evening golden rake casting soft jaali shadows */}
      <directionalLight
        ref={sunRef}
        castShadow
        color="#FFE3BC"
        intensity={3.15}
        position={[8, 20, 9]}
        shadow-mapSize-width={isMobile ? 1024 : 2048}
        shadow-mapSize-height={isMobile ? 1024 : 2048}
        shadow-radius={2.5}
        shadow-bias={-0.00035}
        shadow-normalBias={0.035}
        shadow-camera-near={1}
        shadow-camera-far={58}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={13}
        shadow-camera-bottom={-13}
      />
      {/* Opposite architectural rim light separates dark planes from background */}
      <directionalLight ref={rimRef} color="#FFF4E4" intensity={0.68} position={[-14, 10, 12]} />
      {/* Single centered courtyard bounce fill (well away from columns — zero hotspot glare!) */}
      <pointLight
        ref={bounceRef}
        color="#FFEED6"
        intensity={2.6}
        distance={18}
        decay={2}
        position={[0.4, 4.2, 0.8]}
      />

      <primitive object={assets.grid} />
      <primitive object={assets.plinth} />
      <primitive object={assets.floor} />
      <primitive object={assets.courtFloor} />
      <primitive object={assets.courtCurb} />
      <primitive object={assets.backWall} />
      <primitive object={assets.leftWall} />
      <primitive object={assets.jaaliFrame} />
      <primitive object={assets.parapet} />
      {assets.columns.map((col, idx) => (
        <primitive key={idx} object={col} />
      ))}
      <primitive object={assets.beamGroup} />
      <primitive object={assets.roofGroup} />
      <primitive object={assets.jaaliMesh} />
      {assets.furniturePieces.map((piece, idx) => (
        <primitive key={idx} object={piece.group} />
      ))}
    </group>
  );
}

const CourtyardScene = memo(function CourtyardScene(props: CourtyardSceneProps) {
  return (
    <Canvas
      frameloop="demand"
      shadows="soft"
      dpr={props.isMobile ? [1, 1.35] : [1, 1.5]}
      camera={{ position: [17, 18.5, 17], fov: 28, near: 0.2, far: 120 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
      }}
      className="h-full w-full"
    >
      <CourtyardWorld {...props} />
    </Canvas>
  );
});

export default CourtyardScene;
