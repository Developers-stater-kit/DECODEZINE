'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { ThemeMode } from '@/utils/theme-tokens';
import { buildCourtyardAssets } from './courtyardAssets';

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
  { p: 0.0, pos: [17, 19, 17], look: [0, 0, 0], fov: 28 },
  { p: 0.16, pos: [19, 15, 12], look: [0, 0.6, 0], fov: 28 },
  { p: 0.33, pos: [14, 12.5, 17], look: [0, 1, 0], fov: 30 },
  { p: 0.5, pos: [11.5, 9.5, 15.5], look: [-0.5, 1.2, 0], fov: 32 },
  { p: 0.66, pos: [8.6, 5.8, 11.4], look: [-1.1, 1.25, -0.4], fov: 37 },
  { p: 0.8, pos: [5.4, 3.0, 7.6], look: [-1.6, 1.35, -0.9], fov: 42 },
  { p: 0.92, pos: [3.2, 1.72, 4.9], look: [-2.3, 1.4, -1.1], fov: 48 },
  { p: 1.0, pos: [2.4, 1.56, 3.8], look: [-2.6, 1.42, -1.15], fov: 50 },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / Math.max(0.0001, b - a));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function CourtyardWorld({ progRef, theme, isMobile, invalidateRef }: CourtyardSceneProps) {
  const { camera, gl, invalidate, scene } = useThree();
  const sunRef = useRef<THREE.DirectionalLight>(null);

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

  useEffect(() => {
    const isEvening = theme === 'evening';
    gl.toneMappingExposure = isEvening ? 1.25 : 1.05;
    assets.edgeMat.color.set(isEvening ? '#D8C8B3' : '#49372D');
    scene.fog = new THREE.Fog(isEvening ? '#1C1A18' : '#E6DCCD', 34, 70);
    invalidate();
  }, [assets, gl, invalidate, scene, theme]);

  const tempObj = useMemo(() => new THREE.Object3D(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const p = clamp01(progRef.current.v);
    const isEvening = theme === 'evening';

    (assets.grid.material as THREE.LineBasicMaterial).opacity = 0.5 - p * 0.35;
    assets.plinth.scale.y = Math.max(0.001, easeOutCubic(seg(p, 0.02, 0.12)));

    assets.backWall.scale.y = Math.max(0.001, easeOutCubic(seg(p, 0.13, 0.24)));
    assets.leftWall.scale.y = Math.max(0.001, easeOutCubic(seg(p, 0.16, 0.27)));
    assets.parapet.scale.y = Math.max(0.001, easeOutCubic(seg(p, 0.2, 0.28)));
    assets.columns.forEach((col, idx) => {
      const start = 0.18 + idx * 0.012;
      col.scale.y = Math.max(0.001, easeOutCubic(seg(p, start, start + 0.1)));
    });

    const roofT = easeOutCubic(seg(p, 0.33, 0.47));
    assets.roofGroup.visible = p >= 0.31;
    assets.roofGroup.position.y = (1 - roofT) * 6;

    const jCount = assets.jaaliTransforms.length;
    assets.jaaliTransforms.forEach((item, idx) => {
      const waveStart = 0.5 + (idx / Math.max(1, jCount)) * 0.08;
      const t = easeOutCubic(seg(p, waveStart, waveStart + 0.04));
      tempObj.position.set(item.pos[0], item.pos[1], item.pos[2]);
      tempObj.rotation.set(0, 0, item.rotZ);
      tempObj.scale.set(Math.max(0.001, item.len * t), t, t);
      tempObj.updateMatrix();
      assets.jaaliMesh.setMatrixAt(idx, tempObj.matrix);
    });
    assets.jaaliMesh.instanceMatrix.needsUpdate = true;

    if (sunRef.current) {
      if (isEvening) {
        sunRef.current.position.set(9, 15, -7);
      } else {
        const sunT = easeInOut(seg(p, 0.5, 0.66));
        sunRef.current.position.set(
          THREE.MathUtils.lerp(6, -12, sunT),
          THREE.MathUtils.lerp(20, 9, sunT),
          THREE.MathUtils.lerp(8, 5, sunT),
        );
      }
    }

    const mixT = easeInOut(seg(p, 0.66, 0.77));
    assets.uniforms.uMix.value = mixT;
    assets.edgeMat.opacity = Math.max(0.04, 0.52 * (1 - mixT * 0.85));

    assets.furniturePieces.forEach((piece, idx) => {
      const start = 0.7 + idx * 0.012;
      const t = easeOutCubic(seg(p, start, start + 0.08));
      piece.group.visible = t > 0.01;
      piece.group.scale.setScalar(THREE.MathUtils.lerp(0.6, 1, t));
      piece.group.position.y = piece.targetY + (1 - t) * 0.8;
    });

    const lampT = easeInOut(seg(p, 0.74, 0.86));
    assets.mLanternGlow.emissiveIntensity = (isEvening ? 3.2 : 0.9) * lampT;
    assets.lanternLights.forEach((l) => {
      l.intensity = (isEvening ? 7 : 1.2) * lampT;
    });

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

  const isEvening = theme === 'evening';

  return (
    <group>
      <hemisphereLight
        args={[
          isEvening ? '#7A6E66' : '#F6EBDC',
          isEvening ? '#2A211B' : '#8A7660',
          isEvening ? 0.95 : 1.05,
        ]}
      />
      <directionalLight
        ref={sunRef}
        castShadow
        color={isEvening ? '#E5DDD0' : '#FFE0B5'}
        intensity={isEvening ? 1.5 : 3.1}
        position={isEvening ? [9, 15, -7] : [6, 20, 8]}
        shadow-mapSize-width={isMobile ? 1024 : 2048}
        shadow-mapSize-height={isMobile ? 1024 : 2048}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-near={1}
        shadow-camera-far={55}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={13}
        shadow-camera-bottom={-13}
      />
      {/* Soft warm jaali & courtyard fill so Evening screens read clearly */}
      <pointLight
        color={isEvening ? '#E6B882' : '#FFF1DC'}
        intensity={isEvening ? 3.5 : 1.4}
        distance={14}
        decay={2}
        position={[-4.5, 2.2, -1.2]}
      />

      <primitive object={assets.grid} />
      <primitive object={assets.plinth} />
      <primitive object={assets.floor} />
      <primitive object={assets.courtFloor} />
      <primitive object={assets.backWall} />
      <primitive object={assets.leftWall} />
      <primitive object={assets.parapet} />
      {assets.columns.map((col, idx) => (
        <primitive key={idx} object={col} />
      ))}
      <primitive object={assets.roofGroup} />
      <primitive object={assets.jaaliMesh} />
      {assets.furniturePieces.map((piece, idx) => (
        <primitive key={idx} object={piece.group} />
      ))}
    </group>
  );
}

export default function CourtyardScene(props: CourtyardSceneProps) {
  return (
    <Canvas
      frameloop="demand"
      shadows="soft"
      dpr={props.isMobile ? [1, 1.5] : [1, 1.75]}
      camera={{ position: [17, 19, 17], fov: 28, near: 0.2, far: 120 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
      className="h-full w-full"
    >
      <CourtyardWorld {...props} />
    </Canvas>
  );
}
