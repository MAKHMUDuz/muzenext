import * as THREE from "three";

/**
 * Pointed (ogival) arch outline as a THREE.Shape, centred on x = 0 and
 * standing on y = 0. The rise of the point equals width * sqrt(3) / 2, the
 * classic two-centred Arch construction used by Mimar Kemaleddin's period.
 */
export function pointedArchShape(width: number, height: number): THREE.Shape {
  const w = width;
  const rise = w * (Math.sqrt(3) / 2);
  const springH = Math.max(height - rise, 0.2);
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0);
  shape.lineTo(-w / 2, springH);
  // Left arc: centre at (+w/2, springH), radius w, from 180° to 120°.
  shape.absarc(w / 2, springH, w, Math.PI, (2 * Math.PI) / 3, true);
  // Right arc: centre at (-w/2, springH), radius w, from 60° to 0°.
  shape.absarc(-w / 2, springH, w, Math.PI / 3, 0, true);
  shape.lineTo(w / 2, 0);
  shape.closePath();
  return shape;
}

/** Rectangular shape with a pointed-arch hole per opening. */
export function archedWallShape(
  width: number,
  height: number,
  openings: { centerX: number; width: number; height: number }[],
): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(width / 2, height);
  shape.lineTo(-width / 2, height);
  shape.closePath();
  for (const opening of openings) {
    const hole = pointedArchShape(opening.width, opening.height);
    const path = new THREE.Path(hole.getPoints(32).map((p) => new THREE.Vector2(p.x + opening.centerX, p.y)));
    shape.holes.push(path);
  }
  return shape;
}

/** Simple hip roof: four slopes meeting at a short ridge. */
export function hipRoofGeometry(
  width: number,
  depth: number,
  height: number,
  overhang = 0.8,
): THREE.BufferGeometry {
  const w = width / 2 + overhang;
  const d = depth / 2 + overhang;
  const ridge = Math.max(0, (width - depth) / 2);
  const vertices = [
    // base corners
    -w, 0, -d,
    w, 0, -d,
    w, 0, d,
    -w, 0, d,
    // ridge
    -ridge, height, 0,
    ridge, height, 0,
  ];
  const indices = [
    // front slope (z+)
    3, 2, 5, 3, 5, 4,
    // back slope (z-)
    1, 0, 4, 1, 4, 5,
    // left hip
    0, 3, 4,
    // right hip
    2, 1, 5,
    // base (hidden, keeps the mesh closed)
    0, 1, 2, 0, 2, 3,
  ];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(vertices.flat(), 3),
  );
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const uv: number[] = [];
  for (let i = 0; i < vertices.length; i += 3) {
    uv.push((vertices[i] + w) / (2 * w), (vertices[i + 2] + d) / (2 * d));
  }
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  return geometry;
}

/** Recessed window: dark glass plane framed by a stone surround. */
export function createWindow(
  materials: { stone: THREE.Material; glass: THREE.Material },
  width: number,
  height: number,
  arched: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const sill = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.18, 0.4), materials.stone);
  sill.position.y = -height / 2 - 0.05;
  group.add(sill);

  if (arched) {
    const shape = pointedArchShape(width, height);
    const geometry = new THREE.ShapeGeometry(shape, 24);
    const glass = new THREE.Mesh(geometry, materials.glass);
    group.add(glass);
    const frameShape = pointedArchShape(width + 0.36, height + 0.3);
    frameShape.holes.push(
      new THREE.Path(pointedArchShape(width, height).getPoints(24).map((p) => new THREE.Vector2(p.x, p.y + 0.12))),
    );
    const frame = new THREE.Mesh(new THREE.ShapeGeometry(frameShape, 24), materials.stone);
    frame.position.z = 0.02;
    group.add(frame);
  } else {
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(width, height), materials.glass);
    group.add(glass);
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.36, height + 0.36, 0.12),
      materials.stone,
    );
    frame.position.z = -0.08;
    group.add(frame);
    const mullionV = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, height, 0.06),
      materials.stone,
    );
    mullionV.position.z = 0.03;
    group.add(mullionV);
    const mullionH = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.08, 0.06),
      materials.stone,
    );
    mullionH.position.z = 0.03;
    group.add(mullionH);
  }
  return group;
}

/** Freeze a subtree: static meshes never need per-frame matrix updates. */
export function freezeStatic(root: THREE.Object3D): void {
  root.traverse((child) => {
    child.matrixAutoUpdate = false;
    child.updateMatrix();
  });
}

/** Soft contact shadow blob for cheap grounding. */
export function contactShadow(radius: number, opacity = 0.32): THREE.Mesh {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    gradient.addColorStop(0, `rgba(0,0,0,${opacity})`);
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
  }
  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.01;
  return mesh;
}
