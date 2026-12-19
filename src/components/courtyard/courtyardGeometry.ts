import * as THREE from 'three';

export const WALL_HEIGHT = 3.6;
export const FOOTPRINT = 14.6;
export const HALF = FOOTPRINT / 2;

export function createGroundGrid(colorHex: string): THREE.LineSegments {
  const points: number[] = [];
  const size = 15;
  for (let i = -size; i <= size; i++) {
    points.push(-size, -0.6, i, size, -0.6, i);
    points.push(i, -0.6, -size, i, -0.6, size);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  const mat = new THREE.LineBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.45,
  });
  return new THREE.LineSegments(geo, mat);
}

export function createBackWallGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-HALF, 0);
  shape.lineTo(HALF, 0);
  shape.lineTo(HALF, WALL_HEIGHT);
  shape.lineTo(-HALF, WALL_HEIGHT);
  shape.closePath();

  const centers = [-4.4, 0, 4.4];
  const archW = 1.65;
  const archStraightH = 1.9;
  const sillY = 0.55;

  centers.forEach((cx) => {
    const hole = new THREE.Path();
    const r = archW / 2;
    hole.moveTo(cx - r, sillY);
    hole.lineTo(cx + r, sillY);
    hole.lineTo(cx + r, sillY + archStraightH);
    hole.absarc(cx, sillY + archStraightH, r, 0, Math.PI, false);
    hole.lineTo(cx - r, sillY);
    shape.holes.push(hole);
  });

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.42,
    bevelEnabled: false,
    curveSegments: 20,
  });
  geo.translate(0, 0, -0.21);
  return geo;
}

export function createLeftWallGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-HALF, 0);
  shape.lineTo(HALF, 0);
  shape.lineTo(HALF, WALL_HEIGHT);
  shape.lineTo(-HALF, WALL_HEIGHT);
  shape.closePath();

  // Jaali window opening
  const jaali = new THREE.Path();
  jaali.moveTo(-5.2, 0.75);
  jaali.lineTo(0.8, 0.75);
  jaali.lineTo(0.8, 2.95);
  jaali.lineTo(-5.2, 2.95);
  jaali.closePath();
  shape.holes.push(jaali);

  // Arched doorway opening
  const door = new THREE.Path();
  const dx = 3.8;
  const dr = 0.9;
  door.moveTo(dx - dr, 0);
  door.lineTo(dx + dr, 0);
  door.lineTo(dx + dr, 2.15);
  door.absarc(dx, 2.15, dr, 0, Math.PI, false);
  door.lineTo(dx - dr, 0);
  shape.holes.push(door);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.42,
    bevelEnabled: false,
    curveSegments: 20,
  });
  geo.translate(0, 0, -0.21);
  return geo;
}

export function getColumnPositions(): Array<[number, number]> {
  const c = 2.75;
  return [
    [-c, -c],
    [0, -c],
    [c, -c],
    [c, 0],
    [c, c],
    [0, c],
    [-c, c],
    [-c, 0],
  ];
}

export function createColumnGeometry(): THREE.CylinderGeometry {
  return new THREE.CylinderGeometry(0.14, 0.18, WALL_HEIGHT - 0.38, 18);
}

export function getJaaliBarTransforms(step: number): Array<{
  pos: [number, number, number];
  rotZ: number;
  len: number;
}> {
  const items: Array<{ pos: [number, number, number]; rotZ: number; len: number }> = [];
  const xMin = -5.1;
  const xMax = 0.7;
  const yMin = 0.82;
  const yMax = 2.88;
  const len = step * 1.35;

  for (let x = xMin; x <= xMax; x += step) {
    for (let y = yMin; y <= yMax; y += step) {
      items.push({ pos: [x, y, 0], rotZ: Math.PI / 4, len });
      items.push({ pos: [x, y, 0], rotZ: -Math.PI / 4, len });
    }
  }
  return items;
}

export function attachEdges(
  mesh: THREE.Mesh,
  lineMat: THREE.LineBasicMaterial,
  disposables: THREE.BufferGeometry[],
): THREE.LineSegments {
  const edges = new THREE.EdgesGeometry(mesh.geometry, 26);
  disposables.push(edges);
  const seg = new THREE.LineSegments(edges, lineMat);
  mesh.add(seg);
  return seg;
}
