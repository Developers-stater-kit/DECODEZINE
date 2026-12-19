import * as THREE from 'three';

export interface FurniturePiece {
  group: THREE.Group;
  targetY: number;
}

export interface FurnitureMaterials {
  walnut: THREE.Material;
  sandstone: THREE.Material;
  linen: THREE.Material;
  olive: THREE.Material;
  terracotta: THREE.Material;
  brass: THREE.Material;
  water: THREE.Material;
  marigold: THREE.Material;
  leaf: THREE.Material;
  lanternGlow: THREE.MeshStandardMaterial;
}

function createLeafBladeGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.12, 0.25, 0.04, 0.58);
  shape.quadraticCurveTo(0, 0.72, 0, 0.78);
  shape.quadraticCurveTo(0, 0.72, -0.04, 0.58);
  shape.quadraticCurveTo(-0.12, 0.25, 0, 0);
  const geo = new THREE.ShapeGeometry(shape, 8);
  // Gently arch the blade along its length for organic droop
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = y / 0.78;
    pos.setZ(i, t * t * 0.28);
  }
  geo.computeVertexNormals();
  return geo;
}

function createRoundedPotGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.18, 0),
    new THREE.Vector2(0.24, 0.14),
    new THREE.Vector2(0.29, 0.34),
    new THREE.Vector2(0.3, 0.44),
    new THREE.Vector2(0.325, 0.47),
    new THREE.Vector2(0.325, 0.51),
    new THREE.Vector2(0.275, 0.51),
    new THREE.Vector2(0.255, 0.45),
    new THREE.Vector2(0.01, 0.44),
  ];
  return new THREE.LatheGeometry(pts, 20);
}

export function buildFurniturePieces(mats: FurnitureMaterials): {
  pieces: FurniturePiece[];
  lanternLights: THREE.PointLight[];
} {
  const pieces: FurniturePiece[] = [];
  const lanternLights: THREE.PointLight[] = [];

  const register = (group: THREE.Group, targetY = 0) => {
    group.position.y = targetY;
    pieces.push({ group, targetY });
    return group;
  };

  // Shared detailed geometries
  const potGeo = createRoundedPotGeometry();
  const leafGeo = createLeafBladeGeometry();
  const soilMat = new THREE.MeshStandardMaterial({ color: '#33261E', roughness: 0.96 });

  // 1. Handloom rug with subtle woven border
  const rugG = new THREE.Group();
  const rug = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.025, 2.8), mats.linen);
  rug.position.set(-4.3, 0.018, -3.5);
  rug.receiveShadow = true;
  const rugBorder = new THREE.Mesh(new THREE.BoxGeometry(3.98, 0.018, 2.88), mats.terracotta);
  rugBorder.position.set(-4.3, 0.012, -3.5);
  rugBorder.receiveShadow = true;
  rugG.add(rugBorder, rug);
  register(rugG);

  // 2. Low teak & linen sofa with tapered legs, armrests & angled cushions
  const sofaG = new THREE.Group();
  sofaG.position.set(-4.3, 0, -4.7);
  const legGeo = new THREE.CylinderGeometry(0.032, 0.024, 0.14, 10);
  [
    [-1.44, -0.42],
    [1.44, -0.42],
    [-1.44, 0.42],
    [1.44, 0.42],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, mats.walnut);
    leg.position.set(lx, 0.07, lz);
    leg.castShadow = true;
    sofaG.add(leg);
  });
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 1.06), mats.walnut);
  base.position.y = 0.2;
  base.castShadow = true;
  base.receiveShadow = true;
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 1.04), mats.walnut);
  armL.position.set(-1.53, 0.41, 0);
  armL.castShadow = true;
  const armR = armL.clone();
  armR.position.x = 1.53;
  // Split seat cushions for tailored realism
  const seatL = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.19, 0.94), mats.linen);
  seatL.position.set(-0.73, 0.37, 0.02);
  seatL.castShadow = true;
  seatL.receiveShadow = true;
  const seatR = seatL.clone();
  seatR.position.x = 0.73;
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.94, 0.44, 0.2), mats.linen);
  back.position.set(0, 0.62, -0.37);
  back.castShadow = true;
  const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.34, 0.14), mats.olive);
  c1.position.set(-1.02, 0.6, -0.18);
  c1.rotation.set(-0.22, 0.18, 0.05);
  c1.castShadow = true;
  const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.34, 0.14), mats.terracotta);
  c2.position.set(1.02, 0.6, -0.18);
  c2.rotation.set(-0.22, -0.16, -0.04);
  c2.castShadow = true;
  const c3 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.12), mats.linen);
  c3.position.set(-0.62, 0.58, -0.19);
  c3.rotation.set(-0.28, -0.1, 0);
  sofaG.add(base, armL, armR, seatL, seatR, back, c1, c2, c3);
  register(sofaG);

  // 3. Walnut coffee table with sculpted brass tray & ceramic vessel
  const tableG = new THREE.Group();
  tableG.position.set(-4.3, 0, -3.2);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.065, 0.84), mats.walnut);
  top.position.y = 0.35;
  top.castShadow = true;
  top.receiveShadow = true;
  const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.32, 0.72), mats.walnut);
  leg1.position.set(-0.54, 0.16, 0);
  leg1.castShadow = true;
  const leg2 = leg1.clone();
  leg2.position.x = 0.54;
  const stretcher = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.04, 0.1), mats.walnut);
  stretcher.position.set(0, 0.12, 0);
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.025, 24), mats.brass);
  tray.position.set(0.18, 0.395, 0.04);
  tray.castShadow = true;
  const vasePts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.07, 0),
    new THREE.Vector2(0.11, 0.09),
    new THREE.Vector2(0.085, 0.18),
    new THREE.Vector2(0.045, 0.23),
    new THREE.Vector2(0.055, 0.25),
  ];
  const vase = new THREE.Mesh(new THREE.LatheGeometry(vasePts, 16), mats.terracotta);
  vase.position.set(-0.28, 0.382, -0.06);
  vase.castShadow = true;
  tableG.add(top, leg1, leg2, stretcher, tray, vase);
  register(tableG);

  // 4. Teak daybed with legs, tufted mattress & pair of bolsters
  const daybedG = new THREE.Group();
  daybedG.position.set(4.5, 0, -4.5);
  [
    [-0.95, -0.4],
    [0.95, -0.4],
    [-0.95, 0.4],
    [0.95, 0.4],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, mats.walnut);
    leg.position.set(lx, 0.07, lz);
    leg.castShadow = true;
    daybedG.add(leg);
  });
  const dFrame = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.14, 1.04), mats.walnut);
  dFrame.position.y = 0.2;
  dFrame.castShadow = true;
  dFrame.receiveShadow = true;
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.15, 0.96), mats.olive);
  mattress.position.y = 0.345;
  mattress.castShadow = true;
  mattress.receiveShadow = true;
  const bolsterGeo = new THREE.CylinderGeometry(0.105, 0.105, 0.82, 16);
  const bolsterL = new THREE.Mesh(bolsterGeo, mats.terracotta);
  bolsterL.rotation.x = Math.PI / 2;
  bolsterL.position.set(-0.84, 0.5, 0);
  bolsterL.castShadow = true;
  const bolsterR = bolsterL.clone();
  bolsterR.position.x = 0.84;
  daybedG.add(dFrame, mattress, bolsterL, bolsterR);
  register(daybedG);

  // 5. Sculpted Brass Urli with stone plinth pad, reflective water & marigold cluster
  const urliG = new THREE.Group();
  urliG.position.set(0.55, 0, 0.65);
  urliG.scale.setScalar(1.22);
  const urliPad = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.56, 0.05, 24), mats.sandstone);
  urliPad.position.y = 0.025;
  urliPad.receiveShadow = true;
  urliPad.castShadow = true;
  const profile = [
    new THREE.Vector2(0.01, 0.05),
    new THREE.Vector2(0.28, 0.06),
    new THREE.Vector2(0.58, 0.2),
    new THREE.Vector2(0.7, 0.35),
    new THREE.Vector2(0.73, 0.38),
    new THREE.Vector2(0.65, 0.4),
    new THREE.Vector2(0.59, 0.25),
    new THREE.Vector2(0.01, 0.12),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(profile, 32), mats.brass);
  bowl.castShadow = true;
  bowl.receiveShadow = true;
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.61, 28), mats.water);
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.32;
  // Side loop handles
  const handleGeo = new THREE.TorusGeometry(0.075, 0.018, 8, 16, Math.PI);
  const hL = new THREE.Mesh(handleGeo, mats.brass);
  hL.position.set(-0.71, 0.33, 0);
  hL.rotation.z = Math.PI / 2;
  const hR = new THREE.Mesh(handleGeo, mats.brass);
  hR.position.set(0.71, 0.33, 0);
  hR.rotation.z = -Math.PI / 2;
  urliG.add(urliPad, bowl, water, hL, hR);

  // Floating marigold petals & blossoms
  const flowerOffsets: Array<[number, number, number]> = [
    [-0.18, 0.1, 0.052],
    [0.14, -0.15, 0.048],
    [0.04, 0.22, 0.045],
    [-0.12, -0.2, 0.042],
    [0.24, 0.08, 0.038],
    [-0.02, -0.02, 0.055],
  ];
  flowerOffsets.forEach(([fx, fz, r]) => {
    const fl = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mats.marigold);
    fl.scale.y = 0.65;
    fl.position.set(fx, 0.332, fz);
    urliG.add(fl);
  });
  register(urliG);

  // 6-9. Flared terracotta planters with arching botanical palm leaves (no blocky dodecahedrons!)
  const potCoords: Array<[number, number, number, number]> = [
    [-2.2, -2.1, 1.0, 0.4],
    [-2.35, 0.4, 1.16, 1.2],
    [-1.4, -2.3, 0.86, 2.1],
    [2.05, -1.9, 0.96, 0.9],
  ];
  potCoords.forEach(([px, pz, sc, rotOffset]) => {
    const potG = new THREE.Group();
    potG.position.set(px, 0, pz);
    potG.scale.setScalar(sc);
    const pot = new THREE.Mesh(potGeo, mats.terracotta);
    pot.castShadow = true;
    pot.receiveShadow = true;
    const soil = new THREE.Mesh(new THREE.CircleGeometry(0.26, 16), soilMat);
    soil.rotation.x = -Math.PI / 2;
    soil.position.y = 0.455;
    potG.add(pot, soil);

    const bladeCount = 11;
    for (let b = 0; b < bladeCount; b++) {
      const ang = rotOffset + (b / bladeCount) * Math.PI * 2;
      const tier = b % 2;
      const blade = new THREE.Mesh(leafGeo, mats.leaf);
      blade.position.set(Math.cos(ang) * 0.04, 0.46, Math.sin(ang) * 0.04);
      blade.rotation.y = -ang + Math.PI / 2;
      blade.rotation.x = tier === 0 ? 0.48 : 0.24;
      blade.scale.setScalar(tier === 0 ? 1.05 : 0.82);
      blade.castShadow = true;
      potG.add(blade);
    }
    register(potG);
  });

  // 10. Walnut swing (jhula) with brass chains & cushions under left veranda
  const jhulaG = new THREE.Group();
  jhulaG.position.set(-4.6, 0, 1.5);
  const plank = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.09, 1.8), mats.walnut);
  plank.position.y = 0.56;
  plank.castShadow = true;
  const seatPad = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.085, 1.62), mats.linen);
  seatPad.position.y = 0.64;
  seatPad.receiveShadow = true;
  const jBolster = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.8, 12), mats.olive);
  jBolster.rotation.z = Math.PI / 2;
  jBolster.position.set(0, 0.75, -0.68);
  jhulaG.add(plank, seatPad, jBolster);
  [
    [-0.48, -0.78],
    [0.48, -0.78],
    [-0.48, 0.78],
    [0.48, 0.78],
  ].forEach(([cx, cz]) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.9, 8), mats.brass);
    cord.position.set(cx, 2.0, cz);
    jhulaG.add(cord);
  });
  register(jhulaG);

  // 11. Brass floor lamp
  const lampG = new THREE.Group();
  lampG.position.set(-5.7, 0, -4.5);
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.055, 18), mats.brass);
  lBase.position.y = 0.027;
  const lStem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.48, 10), mats.brass);
  lStem.position.y = 0.76;
  const lShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.25, 0.3, 18, 1, true),
    mats.lanternGlow,
  );
  lShade.position.y = 1.48;
  lampG.add(lBase, lStem, lShade);
  register(lampG);

  // 12. Three crafted hanging brass lanterns along back veranda
  [-3.8, 0, 3.8].forEach((lx) => {
    const lanG = new THREE.Group();
    lanG.position.set(lx, 0, -5.2);
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.85, 6), mats.brass);
    wire.position.y = 3.1;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.11, 10), mats.brass);
    cap.position.y = 2.8;
    const baseRim = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.04, 10), mats.brass);
    baseRim.position.y = 2.42;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.11, 0.34, 10), mats.lanternGlow);
    body.position.y = 2.6;
    const pLight = new THREE.PointLight('#FFBE78', 1.2, 8.5, 2);
    pLight.position.set(0, 2.55, 0);
    lanternLights.push(pLight);
    lanG.add(wire, cap, body, baseRim, pLight);
    register(lanG);
  });

  return { pieces, lanternLights };
}
