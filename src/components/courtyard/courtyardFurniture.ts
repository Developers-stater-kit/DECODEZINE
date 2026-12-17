import * as THREE from 'three';

export interface FurniturePiece {
  group: THREE.Group;
  targetY: number;
}

export interface FurnitureMaterials {
  walnut: THREE.Material;
  linen: THREE.Material;
  olive: THREE.Material;
  terracotta: THREE.Material;
  brass: THREE.Material;
  water: THREE.Material;
  marigold: THREE.Material;
  leaf: THREE.Material;
  lanternGlow: THREE.MeshStandardMaterial;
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

  // 1. Handloom rug
  const rugG = new THREE.Group();
  const rug = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.025, 2.7), mats.linen);
  rug.position.set(-4.3, 0.015, -3.5);
  rug.receiveShadow = true;
  rugG.add(rug);
  register(rugG);

  // 2. Low linen sofa with cushions
  const sofaG = new THREE.Group();
  sofaG.position.set(-4.3, 0, -4.7);
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.24, 1.05), mats.walnut);
  base.position.y = 0.16;
  base.castShadow = true;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.2, 0.96), mats.linen);
  seat.position.y = 0.38;
  seat.castShadow = true;
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.44, 0.2), mats.linen);
  back.position.set(0, 0.62, -0.38);
  back.castShadow = true;
  const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.16), mats.olive);
  c1.position.set(-0.95, 0.56, -0.2);
  const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.16), mats.terracotta);
  c2.position.set(0.95, 0.56, -0.2);
  sofaG.add(base, seat, back, c1, c2);
  register(sofaG);

  // 3. Walnut coffee table
  const tableG = new THREE.Group();
  tableG.position.set(-4.3, 0, -3.2);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.07, 0.8), mats.walnut);
  top.position.y = 0.36;
  top.castShadow = true;
  const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.72), mats.walnut);
  leg1.position.set(-0.52, 0.17, 0);
  const leg2 = leg1.clone();
  leg2.position.x = 0.52;
  tableG.add(top, leg1, leg2);
  register(tableG);

  // 4. Walnut daybed with olive mattress & bolster
  const daybedG = new THREE.Group();
  daybedG.position.set(4.5, 0, -4.5);
  const dFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.22, 1.0), mats.walnut);
  dFrame.position.y = 0.16;
  dFrame.castShadow = true;
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 0.94), mats.olive);
  mattress.position.y = 0.34;
  mattress.castShadow = true;
  const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.8, 12), mats.terracotta);
  bolster.rotation.x = Math.PI / 2;
  bolster.position.set(-0.78, 0.48, 0);
  daybedG.add(dFrame, mattress, bolster);
  register(daybedG);

  // 5. Brass Urli with water & marigolds in foreground courtyard
  const urliG = new THREE.Group();
  urliG.position.set(0.65, 0, 0.75);
  urliG.scale.setScalar(1.25);
  const profile = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.32, 0.02),
    new THREE.Vector2(0.62, 0.18),
    new THREE.Vector2(0.68, 0.32),
    new THREE.Vector2(0.62, 0.34),
    new THREE.Vector2(0.55, 0.2),
    new THREE.Vector2(0.01, 0.08),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(profile, 24), mats.brass);
  bowl.castShadow = true;
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.56, 20), mats.water);
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.24;
  urliG.add(bowl, water);
  const flowerOffsets = [
    [-0.18, 0.1],
    [0.14, -0.15],
    [0.05, 0.2],
    [-0.1, -0.18],
  ];
  flowerOffsets.forEach(([fx, fz]) => {
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), mats.marigold);
    fl.position.set(fx, 0.25, fz);
    urliG.add(fl);
  });
  register(urliG);

  // 6-9. Terracotta pots with courtyard greenery framing the jaali
  const potCoords: Array<[number, number, number]> = [
    [-2.2, -2.1, 1.0],
    [-2.35, 0.35, 1.15],
    [-1.4, -2.3, 0.85],
    [2.05, -1.9, 0.95],
  ];
  potCoords.forEach(([px, pz, sc]) => {
    const potG = new THREE.Group();
    potG.position.set(px, 0, pz);
    potG.scale.setScalar(sc);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.19, 0.48, 14), mats.terracotta);
    pot.position.y = 0.24;
    pot.castShadow = true;
    const f1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), mats.leaf);
    f1.position.set(0, 0.78, 0);
    f1.castShadow = true;
    const f2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), mats.leaf);
    f2.position.set(0.18, 1.02, -0.12);
    f2.castShadow = true;
    potG.add(pot, f1, f2);
    register(potG);
  });

  // 8. Walnut swing (jhula) under left roof
  const jhulaG = new THREE.Group();
  jhulaG.position.set(-4.6, 0, 1.5);
  const plank = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 1.75), mats.walnut);
  plank.position.y = 0.56;
  plank.castShadow = true;
  const seatPad = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 1.6), mats.linen);
  seatPad.position.y = 0.64;
  jhulaG.add(plank, seatPad);
  [
    [-0.46, -0.75],
    [0.46, -0.75],
    [-0.46, 0.75],
    [0.46, 0.75],
  ].forEach(([cx, cz]) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 2.9, 6), mats.brass);
    cord.position.set(cx, 2.0, cz);
    jhulaG.add(cord);
  });
  register(jhulaG);

  // 9. Brass floor lamp
  const lampG = new THREE.Group();
  lampG.position.set(-5.7, 0, -4.5);
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.05, 14), mats.brass);
  lBase.position.y = 0.025;
  const lStem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 1.48, 8), mats.brass);
  lStem.position.y = 0.76;
  const lShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.28, 14, 1, true),
    mats.lanternGlow,
  );
  lShade.position.y = 1.48;
  lampG.add(lBase, lStem, lShade);
  register(lampG);

  // 10. Three hanging brass lanterns along back veranda
  [-3.8, 0, 3.8].forEach((lx) => {
    const lanG = new THREE.Group();
    lanG.position.set(lx, 0, -5.2);
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.85, 6), mats.brass);
    wire.position.y = 3.1;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.34, 8), mats.lanternGlow);
    body.position.y = 2.6;
    const pLight = new THREE.PointLight('#FFB46B', 1.2, 7, 2);
    pLight.position.set(0, 2.55, 0);
    lanternLights.push(pLight);
    lanG.add(wire, body, pLight);
    register(lanG);
  });

  return { pieces, lanternLights };
}
