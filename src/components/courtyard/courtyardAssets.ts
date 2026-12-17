import * as THREE from 'three';
import {
  createHandloomTexture,
  createLimePlasterTexture,
  createSandstoneTexture,
  createTerracottaTexture,
  createWalnutTexture,
  makeClayMaterial,
  type ClayUniforms,
} from './courtyardTextures';
import {
  attachEdges,
  createBackWallGeometry,
  createColumnGeometry,
  createGroundGrid,
  createLeftWallGeometry,
  FOOTPRINT,
  getColumnPositions,
  getJaaliBarTransforms,
  HALF,
  WALL_HEIGHT,
} from './courtyardGeometry';
import { buildFurniturePieces, type FurniturePiece } from './courtyardFurniture';

export interface CourtyardAssets {
  uniforms: ClayUniforms;
  edgeMat: THREE.LineBasicMaterial;
  mLanternGlow: THREE.MeshStandardMaterial;
  grid: THREE.LineSegments;
  plinth: THREE.Mesh;
  floor: THREE.Mesh;
  courtFloor: THREE.Mesh;
  backWall: THREE.Mesh;
  leftWall: THREE.Mesh;
  parapet: THREE.Mesh;
  columns: THREE.Group[];
  roofGroup: THREE.Group;
  jaaliMesh: THREE.InstancedMesh;
  jaaliTransforms: ReturnType<typeof getJaaliBarTransforms>;
  furniturePieces: FurniturePiece[];
  lanternLights: THREE.PointLight[];
  dispose: () => void;
}

export function buildCourtyardAssets(isMobile: boolean): CourtyardAssets {
  const disposablesGeo: THREE.BufferGeometry[] = [];
  const disposablesMat: THREE.Material[] = [];
  const disposablesTex: THREE.Texture[] = [];

  const texSand = createSandstoneTexture();
  const texLime = createLimePlasterTexture();
  const texTerra = createTerracottaTexture();
  const texWalnut = createWalnutTexture();
  const texHandloom = createHandloomTexture();
  disposablesTex.push(texSand, texLime, texTerra, texWalnut, texHandloom);

  const uniforms: ClayUniforms = {
    uMix: { value: 0 },
    uClay: { value: new THREE.Color('#D9CDBD') },
  };

  const mSand = makeClayMaterial({ map: texSand, roughness: 0.88, metalness: 0.02 }, uniforms, 'sand');
  const mLime = makeClayMaterial({ map: texLime, roughness: 0.92, metalness: 0 }, uniforms, 'lime');
  const mTerra = makeClayMaterial({ map: texTerra, roughness: 0.85, metalness: 0.02 }, uniforms, 'terra');
  const mWalnut = makeClayMaterial({ map: texWalnut, roughness: 0.62, metalness: 0.05 }, uniforms, 'walnut');
  const mLinen = makeClayMaterial({ map: texHandloom, roughness: 0.9, metalness: 0 }, uniforms, 'linen');
  const mOlive = makeClayMaterial({ color: '#626B50', roughness: 0.88 }, uniforms, 'olive');
  const mBrass = makeClayMaterial({ color: '#B08D57', roughness: 0.32, metalness: 0.82 }, uniforms, 'brass');
  const mWater = makeClayMaterial({ color: '#272622', roughness: 0.15, metalness: 0.25 }, uniforms, 'water');
  const mMarigold = makeClayMaterial({ color: '#D67D28', roughness: 0.7 }, uniforms, 'marigold');
  const mLeaf = makeClayMaterial({ color: '#4F5C3F', roughness: 0.8 }, uniforms, 'leaf');
  const mLanternGlow = new THREE.MeshStandardMaterial({
    color: '#F5E6C8',
    emissive: new THREE.Color('#FFB46B'),
    emissiveIntensity: 0.9,
    roughness: 0.35,
  });
  const edgeMat = new THREE.LineBasicMaterial({
    color: '#49372D',
    transparent: true,
    opacity: 0.5,
  });

  disposablesMat.push(
    mSand,
    mLime,
    mTerra,
    mWalnut,
    mLinen,
    mOlive,
    mBrass,
    mWater,
    mMarigold,
    mLeaf,
    mLanternGlow,
    edgeMat,
  );

  const grid = createGroundGrid('#8A7660');
  disposablesGeo.push(grid.geometry);
  disposablesMat.push(grid.material as THREE.Material);

  const plinthGeo = new THREE.BoxGeometry(15.2, 0.6, 15.2);
  plinthGeo.translate(0, 0.3, 0);
  disposablesGeo.push(plinthGeo);
  const plinth = new THREE.Mesh(plinthGeo, mSand);
  plinth.position.y = -0.6;
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  attachEdges(plinth, edgeMat, disposablesGeo);

  const floorGeo = new THREE.PlaneGeometry(FOOTPRINT, FOOTPRINT);
  disposablesGeo.push(floorGeo);
  const floor = new THREE.Mesh(floorGeo, mTerra);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.005;
  floor.receiveShadow = true;

  const courtGeo = new THREE.PlaneGeometry(6.2, 6.2);
  disposablesGeo.push(courtGeo);
  const courtFloor = new THREE.Mesh(courtGeo, mSand);
  courtFloor.rotation.x = -Math.PI / 2;
  courtFloor.position.y = 0.012;
  courtFloor.receiveShadow = true;

  const backGeo = createBackWallGeometry();
  const leftGeo = createLeftWallGeometry();
  const paraGeo = new THREE.BoxGeometry(0.32, 1.0, FOOTPRINT);
  paraGeo.translate(0, 0.5, 0);
  disposablesGeo.push(backGeo, leftGeo, paraGeo);

  const backWall = new THREE.Mesh(backGeo, mLime);
  backWall.position.set(0, 0, -HALF);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  attachEdges(backWall, edgeMat, disposablesGeo);

  const leftWall = new THREE.Mesh(leftGeo, mLime);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-HALF, 0, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  attachEdges(leftWall, edgeMat, disposablesGeo);

  const parapet = new THREE.Mesh(paraGeo, mLime);
  parapet.position.set(HALF, 0, 0);
  parapet.castShadow = true;
  parapet.receiveShadow = true;
  attachEdges(parapet, edgeMat, disposablesGeo);

  const colGeo = createColumnGeometry();
  colGeo.translate(0, (WALL_HEIGHT - 0.18) / 2, 0);
  const capGeo = new THREE.BoxGeometry(0.5, 0.16, 0.5);
  capGeo.translate(0, WALL_HEIGHT - 0.1, 0);
  disposablesGeo.push(colGeo, capGeo);

  const columns = getColumnPositions().map(([cx, cz]) => {
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    const shaft = new THREE.Mesh(colGeo, mWalnut);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    const cap = new THREE.Mesh(capGeo, mSand);
    cap.castShadow = true;
    g.add(shaft, cap);
    return g;
  });

  const roofGroup = new THREE.Group();
  const rBackGeo = new THREE.BoxGeometry(FOOTPRINT + 0.4, 0.24, 4.7);
  const rLeftGeo = new THREE.BoxGeometry(4.7, 0.24, FOOTPRINT - 4.3);
  const beamGeo = new THREE.BoxGeometry(5.6, 0.2, 0.18);
  const chajjaBackGeo = new THREE.BoxGeometry(5.8, 0.08, 0.65);
  disposablesGeo.push(rBackGeo, rLeftGeo, beamGeo, chajjaBackGeo);

  const rBack = new THREE.Mesh(rBackGeo, mLime);
  rBack.position.set(0, WALL_HEIGHT + 0.12, -HALF + 2.25);
  rBack.castShadow = true;
  rBack.receiveShadow = true;
  attachEdges(rBack, edgeMat, disposablesGeo);

  const rLeft = new THREE.Mesh(rLeftGeo, mLime);
  rLeft.position.set(-HALF + 2.25, WALL_HEIGHT + 0.12, 2.35);
  rLeft.castShadow = true;
  rLeft.receiveShadow = true;
  attachEdges(rLeft, edgeMat, disposablesGeo);

  const beamFront = new THREE.Mesh(beamGeo, mWalnut);
  beamFront.position.set(0, WALL_HEIGHT - 0.05, 2.75);
  beamFront.castShadow = true;

  const beamRight = new THREE.Mesh(beamGeo, mWalnut);
  beamRight.rotation.y = Math.PI / 2;
  beamRight.position.set(2.75, WALL_HEIGHT - 0.05, 0);
  beamRight.castShadow = true;

  const chajja = new THREE.Mesh(chajjaBackGeo, mSand);
  chajja.position.set(0, WALL_HEIGHT - 0.25, -2.55);
  chajja.rotation.x = 0.28;
  chajja.castShadow = true;

  roofGroup.add(rBack, rLeft, beamFront, beamRight, chajja);

  const jaaliTransforms = getJaaliBarTransforms(isMobile ? 0.42 : 0.3);
  const barGeo = new THREE.BoxGeometry(1, 0.045, 0.09);
  disposablesGeo.push(barGeo);
  const jaaliMesh = new THREE.InstancedMesh(barGeo, mSand, jaaliTransforms.length);
  jaaliMesh.castShadow = true;
  jaaliMesh.receiveShadow = true;
  jaaliMesh.rotation.y = Math.PI / 2;
  jaaliMesh.position.set(-HALF, 0, 0);

  const { pieces: furniturePieces, lanternLights } = buildFurniturePieces({
    walnut: mWalnut,
    linen: mLinen,
    olive: mOlive,
    terracotta: mTerra,
    brass: mBrass,
    water: mWater,
    marigold: mMarigold,
    leaf: mLeaf,
    lanternGlow: mLanternGlow,
  });

  furniturePieces.forEach((p) =>
    p.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh && !disposablesGeo.includes(obj.geometry)) {
        disposablesGeo.push(obj.geometry);
      }
    }),
  );

  return {
    uniforms,
    edgeMat,
    mLanternGlow,
    grid,
    plinth,
    floor,
    courtFloor,
    backWall,
    leftWall,
    parapet,
    columns,
    roofGroup,
    jaaliMesh,
    jaaliTransforms,
    furniturePieces,
    lanternLights,
    dispose: () => {
      disposablesGeo.forEach((g) => g.dispose());
      disposablesMat.forEach((m) => m.dispose());
      disposablesTex.forEach((t) => t.dispose());
    },
  };
}
