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
  courtCurb: THREE.Group;
  backWall: THREE.Mesh;
  leftWall: THREE.Mesh;
  parapet: THREE.Mesh;
  columns: THREE.Group[];
  beamGroup: THREE.Group;
  roofGroup: THREE.Group;
  jaaliMesh: THREE.InstancedMesh;
  jaaliFrame: THREE.Group;
  jaaliTransforms: ReturnType<typeof getJaaliBarTransforms>;
  furniturePieces: FurniturePiece[];
  lanternLights: THREE.PointLight[];
  dispose: () => void;
}

export function buildCourtyardAssets(isMobile: boolean): CourtyardAssets {
  const disposablesGeo: THREE.BufferGeometry[] = [];
  const disposablesMat: THREE.Material[] = [];
  const disposablesTex: THREE.Texture[] = [];

  const sandTex = createSandstoneTexture();
  const limeTex = createLimePlasterTexture();
  const terraTex = createTerracottaTexture();
  const walnutTex = createWalnutTexture();
  const texHandloom = createHandloomTexture();
  disposablesTex.push(
    sandTex.map,
    sandTex.bumpMap,
    limeTex.map,
    limeTex.bumpMap,
    terraTex.map,
    terraTex.bumpMap,
    walnutTex.map,
    walnutTex.bumpMap,
    texHandloom,
  );

  const uniforms: ClayUniforms = {
    uMix: { value: 0 },
    uClay: { value: new THREE.Color('#D8C8B4') },
  };

  // Distinct warm tonal clay tints keep architectural separation alive even before full color bloom
  const mSand = makeClayMaterial(
    {
      map: sandTex.map,
      bumpMap: sandTex.bumpMap,
      bumpScale: 0.045,
      roughness: 0.84,
      metalness: 0.03,
      envMapIntensity: 0.65,
    },
    uniforms,
    'sand',
    '#D4C1A7',
    0.34,
  );
  const mLime = makeClayMaterial(
    {
      map: limeTex.map,
      bumpMap: limeTex.bumpMap,
      bumpScale: 0.032,
      roughness: 0.9,
      metalness: 0,
      envMapIntensity: 0.58,
    },
    uniforms,
    'lime',
    '#E6DAC9',
    0.3,
  );
  const mTerra = makeClayMaterial(
    {
      map: terraTex.map,
      bumpMap: terraTex.bumpMap,
      bumpScale: 0.05,
      roughness: 0.78,
      metalness: 0.03,
      envMapIntensity: 0.62,
    },
    uniforms,
    'terra',
    '#BFA18A',
    0.26,
  );
  const mWalnut = makeClayMaterial(
    {
      map: walnutTex.map,
      bumpMap: walnutTex.bumpMap,
      bumpScale: 0.032,
      roughness: 0.72,
      metalness: 0.02,
      envMapIntensity: 0.52,
    },
    uniforms,
    'walnut',
    '#8E745D',
    0.32,
  );
  const mLinen = makeClayMaterial(
    { map: texHandloom, roughness: 0.92, metalness: 0, envMapIntensity: 0.45 },
    uniforms,
    'linen',
    '#E6DDD0',
    0.4,
  );
  const mOlive = makeClayMaterial(
    { color: '#647052', roughness: 0.88, envMapIntensity: 0.48 },
    uniforms,
    'olive',
    '#9FA18F',
    0.22,
  );
  const mBrass = makeClayMaterial(
    {
      color: '#C7A064',
      roughness: 0.24,
      metalness: 0.92,
      envMapIntensity: 1.55,
    },
    uniforms,
    'brass',
    '#C4A882',
    0.45,
  );
  const mWater = makeClayMaterial(
    {
      color: '#1F2A2A',
      roughness: 0.06,
      metalness: 0.35,
      envMapIntensity: 1.85,
    },
    uniforms,
    'water',
    '#6F6A62',
    0.35,
  );
  const mMarigold = makeClayMaterial(
    { color: '#DC8124', roughness: 0.65, envMapIntensity: 0.55 },
    uniforms,
    'marigold',
    '#D4B38A',
    0.28,
  );
  const mLeaf = makeClayMaterial(
    {
      color: '#4F6340',
      roughness: 0.72,
      side: THREE.DoubleSide,
      envMapIntensity: 0.6,
    },
    uniforms,
    'leaf',
    '#89917A',
    0.25,
  );
  const mLanternGlow = new THREE.MeshStandardMaterial({
    color: '#FEEACA',
    emissive: new THREE.Color('#FFBE78'),
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });
  const edgeMat = new THREE.LineBasicMaterial({
    color: '#49372D',
    transparent: true,
    opacity: 0.42,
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

  // Stepped architectural plinth with recessed shadow reveal band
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

  // Recessed-feel sandstone courtyard inlay + raised perimeter curb border
  const courtGeo = new THREE.PlaneGeometry(6.0, 6.0);
  disposablesGeo.push(courtGeo);
  const courtFloor = new THREE.Mesh(courtGeo, mSand);
  courtFloor.rotation.x = -Math.PI / 2;
  courtFloor.position.y = 0.014;
  courtFloor.receiveShadow = true;

  const courtCurb = new THREE.Group();
  const curbLongGeo = new THREE.BoxGeometry(6.48, 0.065, 0.24);
  const curbShortGeo = new THREE.BoxGeometry(0.24, 0.065, 6.0);
  disposablesGeo.push(curbLongGeo, curbShortGeo);
  const cNorth = new THREE.Mesh(curbLongGeo, mSand);
  cNorth.position.set(0, 0.032, -3.12);
  const cSouth = cNorth.clone();
  cSouth.position.z = 3.12;
  const cWest = new THREE.Mesh(curbShortGeo, mSand);
  cWest.position.set(-3.12, 0.032, 0);
  const cEast = cWest.clone();
  cEast.position.x = 3.12;
  [cNorth, cSouth, cWest, cEast].forEach((m) => {
    m.castShadow = true;
    m.receiveShadow = true;
    courtCurb.add(m);
  });

  // Thicker masonry walls (depth 0.42) with carved sill ledges
  const backGeo = createBackWallGeometry();
  const leftGeo = createLeftWallGeometry();
  const paraGeo = new THREE.BoxGeometry(0.36, 1.0, FOOTPRINT);
  paraGeo.translate(0, 0.5, 0);
  const paraCapGeo = new THREE.BoxGeometry(0.46, 0.08, FOOTPRINT + 0.14);
  disposablesGeo.push(backGeo, leftGeo, paraGeo, paraCapGeo);

  const backWall = new THREE.Mesh(backGeo, mLime);
  backWall.position.set(0, 0, -HALF);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  attachEdges(backWall, edgeMat, disposablesGeo);

  // Sandstone window sill ledges on the 3 back arches
  const archSillGeo = new THREE.BoxGeometry(1.88, 0.08, 0.58);
  disposablesGeo.push(archSillGeo);
  [-4.4, 0, 4.4].forEach((ax) => {
    const sill = new THREE.Mesh(archSillGeo, mSand);
    sill.position.set(ax, 0.55, 0.02);
    sill.castShadow = true;
    sill.receiveShadow = true;
    backWall.add(sill);
  });

  const leftWall = new THREE.Mesh(leftGeo, mLime);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-HALF, 0, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  attachEdges(leftWall, edgeMat, disposablesGeo);

  // Sandstone reveal frame around the jaali opening
  const jaaliFrame = new THREE.Group();
  jaaliFrame.rotation.y = Math.PI / 2;
  jaaliFrame.position.set(-HALF, 0, 0);
  const jfHorizGeo = new THREE.BoxGeometry(6.22, 0.12, 0.52);
  const jfVertGeo = new THREE.BoxGeometry(0.12, 2.2, 0.52);
  disposablesGeo.push(jfHorizGeo, jfVertGeo);
  const jfBot = new THREE.Mesh(jfHorizGeo, mSand);
  jfBot.position.set(-2.2, 0.72, 0);
  const jfTop = new THREE.Mesh(jfHorizGeo, mSand);
  jfTop.position.set(-2.2, 2.98, 0);
  const jfLeft = new THREE.Mesh(jfVertGeo, mSand);
  jfLeft.position.set(-5.24, 1.85, 0);
  const jfRight = new THREE.Mesh(jfVertGeo, mSand);
  jfRight.position.set(0.84, 1.85, 0);
  [jfBot, jfTop, jfLeft, jfRight].forEach((m) => {
    m.castShadow = true;
    m.receiveShadow = true;
    jaaliFrame.add(m);
  });

  const parapet = new THREE.Mesh(paraGeo, mLime);
  parapet.position.set(HALF, 0, 0);
  parapet.castShadow = true;
  parapet.receiveShadow = true;
  const paraCap = new THREE.Mesh(paraCapGeo, mSand);
  paraCap.position.set(0, 1.02, 0);
  paraCap.castShadow = true;
  paraCap.receiveShadow = true;
  parapet.add(paraCap);
  attachEdges(parapet, edgeMat, disposablesGeo);

  // Crafted courtyard columns: stepped sandstone base + tapered shaft + flared corbel capital
  const basePadGeo = new THREE.BoxGeometry(0.56, 0.14, 0.56);
  basePadGeo.translate(0, 0.07, 0);
  const baseNeckGeo = new THREE.BoxGeometry(0.42, 0.1, 0.42);
  baseNeckGeo.translate(0, 0.19, 0);
  const colGeo = createColumnGeometry();
  colGeo.translate(0, 0.24 + (WALL_HEIGHT - 0.38) / 2, 0);
  const capGeo = new THREE.BoxGeometry(0.48, 0.11, 0.48);
  capGeo.translate(0, WALL_HEIGHT - 0.19, 0);
  const bracketGeo = new THREE.BoxGeometry(0.82, 0.11, 0.28);
  bracketGeo.translate(0, WALL_HEIGHT - 0.09, 0);
  disposablesGeo.push(basePadGeo, baseNeckGeo, colGeo, capGeo, bracketGeo);

  const columns = getColumnPositions().map(([cx, cz]) => {
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    const bPad = new THREE.Mesh(basePadGeo, mSand);
    bPad.castShadow = true;
    bPad.receiveShadow = true;
    const bNeck = new THREE.Mesh(baseNeckGeo, mSand);
    bNeck.castShadow = true;
    const shaft = new THREE.Mesh(colGeo, mWalnut);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    const cap = new THREE.Mesh(capGeo, mSand);
    cap.castShadow = true;
    const brX = new THREE.Mesh(bracketGeo, mWalnut);
    brX.castShadow = true;
    const brZ = new THREE.Mesh(bracketGeo, mWalnut);
    brZ.rotation.y = Math.PI / 2;
    brZ.castShadow = true;
    g.add(bPad, bNeck, shaft, cap, brX, brZ);
    return g;
  });

  // Separate beam + exposed veranda rafter group for richer staggered assembly
  const beamGroup = new THREE.Group();
  const beamGeo = new THREE.BoxGeometry(5.85, 0.22, 0.2);
  const rafterGeo = new THREE.BoxGeometry(0.11, 0.14, 4.4);
  const rafterSideGeo = new THREE.BoxGeometry(4.4, 0.14, 0.11);
  disposablesGeo.push(beamGeo, rafterGeo, rafterSideGeo);

  const beamFront = new THREE.Mesh(beamGeo, mWalnut);
  beamFront.position.set(0, WALL_HEIGHT - 0.01, 2.75);
  beamFront.castShadow = true;
  beamFront.receiveShadow = true;

  const beamBack = beamFront.clone();
  beamBack.position.set(0, WALL_HEIGHT - 0.01, -2.75);

  const beamRight = new THREE.Mesh(beamGeo, mWalnut);
  beamRight.rotation.y = Math.PI / 2;
  beamRight.position.set(2.75, WALL_HEIGHT - 0.01, 0);
  beamRight.castShadow = true;

  const beamLeft = beamRight.clone();
  beamLeft.position.set(-2.75, WALL_HEIGHT - 0.01, 0);

  beamGroup.add(beamFront, beamBack, beamRight, beamLeft);

  // Exposed wooden rafters under the back & left roof slabs
  for (let rx = -6.4; rx <= 6.4; rx += 1.06) {
    const r = new THREE.Mesh(rafterGeo, mWalnut);
    r.position.set(rx, WALL_HEIGHT - 0.05, -HALF + 2.25);
    r.castShadow = true;
    beamGroup.add(r);
  }
  for (let rz = -1.6; rz <= 6.4; rz += 1.06) {
    const r = new THREE.Mesh(rafterSideGeo, mWalnut);
    r.position.set(-HALF + 2.25, WALL_HEIGHT - 0.05, rz);
    r.castShadow = true;
    beamGroup.add(r);
  }

  // Roof slabs with sandstone coping fascia & chajja rain-drip eaves
  const roofGroup = new THREE.Group();
  const rBackGeo = new THREE.BoxGeometry(FOOTPRINT + 0.5, 0.24, 4.8);
  const rLeftGeo = new THREE.BoxGeometry(4.8, 0.24, FOOTPRINT - 4.2);
  const fasciaBackGeo = new THREE.BoxGeometry(FOOTPRINT + 0.66, 0.09, 0.22);
  const fasciaLeftGeo = new THREE.BoxGeometry(0.22, 0.09, FOOTPRINT - 4.1);
  const chajjaBackGeo = new THREE.BoxGeometry(6.0, 0.08, 0.72);
  disposablesGeo.push(rBackGeo, rLeftGeo, fasciaBackGeo, fasciaLeftGeo, chajjaBackGeo);

  const rBack = new THREE.Mesh(rBackGeo, mLime);
  rBack.position.set(0, WALL_HEIGHT + 0.14, -HALF + 2.25);
  rBack.castShadow = true;
  rBack.receiveShadow = true;
  attachEdges(rBack, edgeMat, disposablesGeo);

  const fasciaBack = new THREE.Mesh(fasciaBackGeo, mSand);
  fasciaBack.position.set(0, WALL_HEIGHT + 0.27, -HALF + 4.62);
  fasciaBack.castShadow = true;

  const rLeft = new THREE.Mesh(rLeftGeo, mLime);
  rLeft.position.set(-HALF + 2.25, WALL_HEIGHT + 0.14, 2.4);
  rLeft.castShadow = true;
  rLeft.receiveShadow = true;
  attachEdges(rLeft, edgeMat, disposablesGeo);

  const fasciaLeft = new THREE.Mesh(fasciaLeftGeo, mSand);
  fasciaLeft.position.set(-HALF + 4.62, WALL_HEIGHT + 0.27, 2.4);
  fasciaLeft.castShadow = true;

  const chajja = new THREE.Mesh(chajjaBackGeo, mSand);
  chajja.position.set(0, WALL_HEIGHT - 0.24, -2.5);
  chajja.rotation.x = 0.28;
  chajja.castShadow = true;
  chajja.receiveShadow = true;

  const chajjaSide = new THREE.Mesh(chajjaBackGeo, mSand);
  chajjaSide.rotation.order = 'YXZ';
  chajjaSide.rotation.set(0.28, Math.PI / 2, 0);
  chajjaSide.position.set(-2.5, WALL_HEIGHT - 0.24, 0.0);
  chajjaSide.castShadow = true;
  chajjaSide.receiveShadow = true;

  roofGroup.add(rBack, rLeft, fasciaBack, fasciaLeft, chajja, chajjaSide);

  const jaaliTransforms = getJaaliBarTransforms(isMobile ? 0.42 : 0.3);
  const barGeo = new THREE.BoxGeometry(1, 0.052, 0.12);
  disposablesGeo.push(barGeo);
  const jaaliMesh = new THREE.InstancedMesh(barGeo, mSand, jaaliTransforms.length);
  jaaliMesh.castShadow = true;
  jaaliMesh.receiveShadow = true;
  jaaliMesh.rotation.y = Math.PI / 2;
  jaaliMesh.position.set(-HALF, 0, 0);

  const { pieces: furniturePieces, lanternLights } = buildFurniturePieces({
    walnut: mWalnut,
    sandstone: mSand,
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
      if (
        obj instanceof THREE.Mesh &&
        obj.material instanceof THREE.Material &&
        !disposablesMat.includes(obj.material)
      ) {
        disposablesMat.push(obj.material);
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
    courtCurb,
    backWall,
    leftWall,
    parapet,
    columns,
    beamGroup,
    roofGroup,
    jaaliMesh,
    jaaliFrame,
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
