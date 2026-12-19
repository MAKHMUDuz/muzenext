import * as THREE from "three";

import { FLOOR_Y } from "../data/world";
import {
  archedWallShape,
  freezeStatic,
  hipRoofGeometry,
} from "./GeometryHelpers";
import type { MaterialsLibrary } from "./MaterialsLibrary";

const DOOR_HALF = 1.72;
const DOOR_HEIGHT = 4.3;
const FACADE_Z = 9.35;
const FACADE_THICKNESS = 1.0;
const BUILDING_HALF_WIDTH = 24.5;
const SIDE_HEIGHT = 15;
const CENTER_HEIGHT = 19;
const PORTICO_HALF = 10.3;
const PORTICO_PIER_XS = [-9.5833, -5.75, -1.9167, 1.9167, 5.75, 9.5833];
const ARCH_CENTERS = [-7.6667, -3.8333, 0, 3.8333, 7.6667];
const ARCH_WIDTH = 3.0;
const ARCH_HEIGHT = 8.0;
const PORTICO_SCREEN_Z = 11.6;

interface MeshOptions {
  castShadow?: boolean;
  receiveShadow?: boolean;
}

/**
 * Procedural digital reconstruction of the historic Gazi Rectorate building.
 * Massing, façade elements and the five-arch portico follow the official
 * "Binamızın Tarihi" description; ornament detail is interpreted.
 */
export class BuildingBuilder {
  readonly group = new THREE.Group();

  constructor(private readonly materials: MaterialsLibrary) {}

  build(): THREE.Group {
    this.buildCourtyard();
    this.buildMass();
    this.buildFacade();
    this.buildPortico();
    this.buildBalcony();
    this.buildRoofs();
    this.buildObservatory();
    this.buildPlatform();
    this.buildTreesAndLamps();
    this.group.name = "building";
    freezeStatic(this.group);
    return this.group;
  }

  // --- helpers -----------------------------------------------------------

  private box(
    width: number,
    height: number,
    depth: number,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    options: MeshOptions = {},
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = options.castShadow ?? true;
    mesh.receiveShadow = options.receiveShadow ?? true;
    this.group.add(mesh);
    return mesh;
  }

  private cylinder(
    radiusTop: number,
    radiusBottom: number,
    height: number,
    segments: number,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments),
      material,
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.group.add(mesh);
    return mesh;
  }

  // --- courtyard ---------------------------------------------------------

  private buildCourtyard(): void {
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(54, 28),
      this.materials.pavement(),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, 0, 21.2);
    ground.receiveShadow = true;
    ground.userData.walkable = true;
    this.group.add(ground);

    const lawnLeft = new THREE.Mesh(new THREE.PlaneGeometry(9, 25), this.materials.grass());
    lawnLeft.rotation.x = -Math.PI / 2;
    lawnLeft.position.set(-20.4, 0.005, 21.2);
    lawnLeft.receiveShadow = true;
    this.group.add(lawnLeft);

    const lawnRight = lawnLeft.clone();
    lawnRight.position.x = 20.4;
    this.group.add(lawnRight);

    const path = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 20), this.materials.stoneLight());
    path.rotation.x = -Math.PI / 2;
    path.position.set(0, 0.01, 23.4);
    path.receiveShadow = true;
    this.group.add(path);

    // Boundary walls matching the collision colliders.
    this.box(1.4, 1.7, 51, this.materials.stone(), -26.3, 0.85, 10.5);
    this.box(1.4, 1.7, 51, this.materials.stone(), 26.3, 0.85, 10.5);
    this.box(54, 1.7, 1.4, this.materials.stone(), 0, 0.85, 35.2);
    // Coping stones.
    this.box(1.6, 0.16, 51.2, this.materials.stoneLight(), -26.3, 1.78, 10.5);
    this.box(1.6, 0.16, 51.2, this.materials.stoneLight(), 26.3, 1.78, 10.5);
    this.box(54.2, 0.16, 1.6, this.materials.stoneLight(), 0, 1.78, 35.2);

    // Hedges inside the walls.
    for (const x of [-24.6, 24.6]) {
      this.box(1.2, 0.8, 24, this.materials.foliage(), x, 0.4, 21.2, { castShadow: false });
    }
  }

  // --- main mass ---------------------------------------------------------

  private buildMass(): void {
    const depth = 21.45; // z from -12.6 to 8.85
    // Hollow shell: side and rear walls enclose the interior without filling
    // the space where the lobby and gallery live.
    for (const sign of [-1, 1]) {
      this.box(1.0, SIDE_HEIGHT, depth, this.materials.stone(), sign * 24.0, SIDE_HEIGHT / 2, 8.85 - depth / 2);
    }
    this.box(BUILDING_HALF_WIDTH * 2, SIDE_HEIGHT, 0.5, this.materials.stone(), 0, SIDE_HEIGHT / 2, -12.65);
    // Raised central section above the portico.
    this.box(21.4, CENTER_HEIGHT - SIDE_HEIGHT, 6.5, this.materials.stone(), 0, (CENTER_HEIGHT + SIDE_HEIGHT) / 2, 5.6);
    // Rear façade detail: arched windows on the back wall.
    for (let i = -3; i <= 3; i += 1) {
      this.box(2.0, 3.6, 0.2, this.materials.glass(), i * 5.4, 3.2, -12.65, {
        castShadow: false,
      });
      this.box(2.3, 0.3, 0.3, this.materials.stoneLight(), i * 5.4, 1.3, -12.7);
    }
  }

  // --- façade ------------------------------------------------------------

  private buildFacade(): void {
    const stone = this.materials.stone();
    const light = this.materials.stoneLight();
    const glass = this.materials.glass();

    // Side segments (solid boxes).
    const sideWidth = BUILDING_HALF_WIDTH - PORTICO_HALF;
    for (const sign of [-1, 1]) {
      this.box(
        sideWidth,
        SIDE_HEIGHT,
        FACADE_THICKNESS,
        stone,
        sign * (PORTICO_HALF + sideWidth / 2),
        SIDE_HEIGHT / 2,
        FACADE_Z,
      );
    }

    // Central segment with a pointed-arch doorway.
    const centerShape = new THREE.Shape();
    centerShape.moveTo(-PORTICO_HALF, 0);
    centerShape.lineTo(PORTICO_HALF, 0);
    centerShape.lineTo(PORTICO_HALF, CENTER_HEIGHT);
    centerShape.lineTo(-PORTICO_HALF, CENTER_HEIGHT);
    centerShape.closePath();
    const doorShape = new THREE.Shape();
    const spring = DOOR_HEIGHT - DOOR_HALF * Math.sqrt(3);
    doorShape.moveTo(-DOOR_HALF, 0);
    doorShape.lineTo(-DOOR_HALF, spring);
    doorShape.absarc(DOOR_HALF, spring, DOOR_HALF * 2, Math.PI, (2 * Math.PI) / 3, true);
    doorShape.absarc(-DOOR_HALF, spring, DOOR_HALF * 2, Math.PI / 3, 0, true);
    doorShape.lineTo(DOOR_HALF, 0);
    doorShape.closePath();
    centerShape.holes.push(new THREE.Path(doorShape.getPoints(28).map((p) => p.clone())));

    const centerGeometry = new THREE.ExtrudeGeometry(centerShape, {
      depth: FACADE_THICKNESS,
      bevelEnabled: false,
      curveSegments: 28,
    });
    const centerWall = new THREE.Mesh(centerGeometry, stone);
    centerWall.position.z = FACADE_Z - FACADE_THICKNESS / 2;
    centerWall.castShadow = true;
    centerWall.receiveShadow = true;
    this.group.add(centerWall);

    // Door surround and open wooden doors.
    const surroundShape = new THREE.Shape();
    const outerHalf = DOOR_HALF + 0.32;
    const outerSpring = DOOR_HEIGHT + 0.28 - outerHalf * Math.sqrt(3);
    surroundShape.moveTo(-outerHalf, 0);
    surroundShape.lineTo(-outerHalf, outerSpring);
    surroundShape.absarc(outerHalf, outerSpring, outerHalf * 2, Math.PI, (2 * Math.PI) / 3, true);
    surroundShape.absarc(-outerHalf, outerSpring, outerHalf * 2, Math.PI / 3, 0, true);
    surroundShape.lineTo(outerHalf, 0);
    surroundShape.closePath();
    surroundShape.holes.push(new THREE.Path(doorShape.getPoints(28).map((p) => p.clone())));
    const surround = new THREE.Mesh(
      new THREE.ExtrudeGeometry(surroundShape, { depth: 0.3, bevelEnabled: false, curveSegments: 28 }),
      this.materials.marble(),
    );
    surround.position.z = FACADE_Z + FACADE_THICKNESS / 2 - 0.05;
    this.group.add(surround);

    const doorMaterial = this.materials.wood();
    for (const sign of [-1, 1]) {
      const door = new THREE.Mesh(new THREE.BoxGeometry(DOOR_HALF - 0.08, DOOR_HEIGHT - 0.5, 0.12), doorMaterial);
      door.position.set(sign * (DOOR_HALF - 0.3), (DOOR_HEIGHT - 0.5) / 2, FACADE_Z - 0.6);
      door.rotation.y = sign * -0.5;
      door.castShadow = true;
      this.group.add(door);
    }
    const threshold = this.box(DOOR_HALF * 2, 0.12, 1.6, light, 0, 0.06, FACADE_Z - 0.2);

    // Window grid on the side segments.
    const rows: { y: number; arched: boolean; width: number; height: number }[] = [
      { y: 3.1, arched: false, width: 1.5, height: 2.2 },
      { y: 6.5, arched: true, width: 1.4, height: 2.5 },
      { y: 9.9, arched: false, width: 1.5, height: 2.2 },
      { y: 13.2, arched: false, width: 1.4, height: 1.9 },
    ];
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 4; i += 1) {
        const x = sign * (12.6 + i * 3.3);
        for (const row of rows) {
          const windowGroup = this.window(row.width, row.height, row.arched, glass, light);
          windowGroup.position.set(x, row.y, FACADE_Z + FACADE_THICKNESS / 2 + 0.01);
          this.group.add(windowGroup);
        }
      }
    }

    // Above the portico: two rows of windows on the central segment.
    for (let i = -2; i <= 2; i += 1) {
      const w1 = this.window(1.3, 2.0, false, glass, light);
      w1.position.set(i * 3.4, 14.3, FACADE_Z + FACADE_THICKNESS / 2 + 0.01);
      this.group.add(w1);
      const w2 = this.window(1.2, 1.8, false, glass, light);
      w2.position.set(i * 3.4, 17.2, FACADE_Z + FACADE_THICKNESS / 2 + 0.01);
      this.group.add(w2);
    }

    // Continuous stone band at ground floor level and the main cornice.
    this.box(BUILDING_HALF_WIDTH * 2 + 0.3, 0.4, 0.5, light, 0, 1.05, FACADE_Z + FACADE_THICKNESS / 2, {
      castShadow: false,
    });
    this.box(BUILDING_HALF_WIDTH * 2 + 0.6, 0.55, 0.8, light, 0, SIDE_HEIGHT - 0.2, FACADE_Z + 0.1);
    this.box(21.6, 0.55, 0.9, light, 0, CENTER_HEIGHT - 0.2, FACADE_Z + 0.1);
    void threshold;
  }

  private window(
    width: number,
    height: number,
    arched: boolean,
    glass: THREE.Material,
    stone: THREE.Material,
  ): THREE.Group {
    const group = new THREE.Group();
    if (arched) {
      const shape = new THREE.Shape();
      const spring = height - width * (Math.sqrt(3) / 2);
      shape.moveTo(-width / 2, 0);
      shape.lineTo(-width / 2, spring);
      shape.absarc(width / 2, spring, width, Math.PI, (2 * Math.PI) / 3, true);
      shape.absarc(-width / 2, spring, width, Math.PI / 3, 0, true);
      shape.lineTo(width / 2, 0);
      shape.closePath();
      const pane = new THREE.Mesh(new THREE.ShapeGeometry(shape, 20), glass);
      group.add(pane);
      const frameShape = new THREE.Shape();
      frameShape.moveTo(-width / 2 - 0.18, 0);
      frameShape.lineTo(-width / 2 - 0.18, spring);
      frameShape.absarc(width / 2 + 0.18, spring, width + 0.36, Math.PI, (2 * Math.PI) / 3, true);
      frameShape.absarc(-width / 2 - 0.18, spring, width + 0.36, Math.PI / 3, 0, true);
      frameShape.lineTo(width / 2 + 0.18, 0);
      frameShape.closePath();
      frameShape.holes.push(new THREE.Path(shape.getPoints(20)));
      const frame = new THREE.Mesh(new THREE.ShapeGeometry(frameShape, 20), stone);
      frame.position.z = 0.02;
      group.add(frame);
    } else {
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), glass);
      group.add(pane);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(width + 0.32, height + 0.32, 0.1), stone);
      frame.position.z = -0.06;
      group.add(frame);
      const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.06, height, 0.05), stone);
      mullionV.position.z = 0.03;
      group.add(mullionV);
      const mullionH = new THREE.Mesh(new THREE.BoxGeometry(width, 0.06, 0.05), stone);
      mullionH.position.z = 0.03;
      group.add(mullionH);
    }
    const sill = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.16, 0.35), stone);
    sill.position.set(0, -0.1, 0.12);
    group.add(sill);
    return group;
  }

  // --- portico -----------------------------------------------------------

  private buildPortico(): void {
    const marble = this.materials.marble();
    const stone = this.materials.stoneLight();

    const wallShape = archedWallShape(
      PORTICO_HALF * 2,
      9.6,
      ARCH_CENTERS.map((centerX) => ({ centerX, width: ARCH_WIDTH, height: ARCH_HEIGHT })),
    );
    const screen = new THREE.Mesh(
      new THREE.ExtrudeGeometry(wallShape, {
        depth: 0.8,
        bevelEnabled: false,
        curveSegments: 28,
      }),
      stone,
    );
    screen.position.z = PORTICO_SCREEN_Z;
    screen.castShadow = true;
    screen.receiveShadow = true;
    this.group.add(screen);

    // Arch keystones and archivolt trim.
    for (const centerX of ARCH_CENTERS) {
      const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.5, 0.24), marble);
      keystone.position.set(centerX, ARCH_HEIGHT + 0.06, PORTICO_SCREEN_Z + 0.85);
      this.group.add(keystone);
    }

    // Six composite marble columns.
    for (const x of PORTICO_PIER_XS) {
      this.cylinder(0.55, 0.62, 0.45, 24, marble, x, FLOOR_Y + 0.22, 12.45);
      this.cylinder(0.32, 0.36, 6.8, 24, marble, x, FLOOR_Y + 0.45 + 3.4, 12.45);
      // Stalactite-inspired capital: stacked, progressively smaller drums.
      const capitalY = FLOOR_Y + 0.45 + 6.8;
      this.cylinder(0.42, 0.34, 0.28, 24, marble, x, capitalY + 0.14, 12.45);
      this.cylinder(0.5, 0.42, 0.22, 24, marble, x, capitalY + 0.39, 12.45);
      this.cylinder(0.6, 0.5, 0.18, 24, marble, x, capitalY + 0.59, 12.45);
      // Abacus.
      const abacus = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.16, 1.15), marble);
      abacus.position.set(x, capitalY + 0.76, 12.45);
      abacus.castShadow = true;
      this.group.add(abacus);
    }

    // Entablature above the arch screen.
    this.box(PORTICO_HALF * 2 + 0.6, 0.62, 1.5, stone, 0, 9.9, 12.2);
    this.box(PORTICO_HALF * 2 + 0.2, 0.22, 1.1, marble, 0, 10.32, 12.2);
  }

  // --- balcony and terrace ------------------------------------------------

  private buildBalcony(): void {
    const redMarble = this.materials.redMarble();
    const plaster = this.materials.plaster();
    const stone = this.materials.stoneLight();

    // Balcony slab.
    this.box(PORTICO_HALF * 2 + 0.4, 0.35, 2.6, stone, 0, 10.55, 11.6);

    // Closed balcony: back wall plus red marble quadruple columns.
    this.box(PORTICO_HALF * 2 + 0.2, 2.0, 0.25, plaster, 0, 11.7, 10.35);
    for (let i = 0; i < 6; i += 1) {
      const x = -PORTICO_HALF + 0.2 + i * (PORTICO_HALF * 2 - 0.4) / 5;
      this.box(0.34, 2.0, 0.34, stone, x, 11.7, 12.55);
      if (i < 5) {
        const gapStart = x + 0.45;
        const gapEnd = x + (PORTICO_HALF * 2 - 0.4) / 5 - 0.45;
        const span = gapEnd - gapStart;
        for (let k = 0; k < 4; k += 1) {
          const cx = gapStart + (span * (k + 0.5)) / 4;
          this.cylinder(0.075, 0.075, 1.75, 10, redMarble, cx, 11.7, 12.55);
        }
      }
    }
    // Balcony parapet and lintel.
    this.box(PORTICO_HALF * 2 + 0.4, 0.3, 0.4, stone, 0, 10.75, 12.6);
    this.box(PORTICO_HALF * 2 + 0.4, 0.3, 0.4, stone, 0, 12.65, 12.6);

    // Terrace above the balcony.
    this.box(PORTICO_HALF * 2 + 0.4, 0.28, 2.7, stone, 0, 12.85, 11.6);
    for (let i = 0; i < 13; i += 1) {
      const x = -PORTICO_HALF + 0.5 + (i * (PORTICO_HALF * 2 - 1)) / 12;
      this.box(0.22, 0.8, 0.22, stone, x, 13.35, 12.7);
    }
    this.box(PORTICO_HALF * 2 + 0.2, 0.18, 0.3, stone, 0, 13.8, 12.7);
  }

  // --- roofs -------------------------------------------------------------

  private buildRoofs(): void {
    const tile = this.materials.tile();
    const wood = this.materials.wood();

    for (const sign of [-1, 1]) {
      const roof = new THREE.Mesh(hipRoofGeometry(14.2, 21.45, 3.1, 0.9), tile);
      roof.position.set(sign * (PORTICO_HALF + 7.1), SIDE_HEIGHT, 8.85 - 21.45 / 2);
      roof.castShadow = true;
      roof.receiveShadow = true;
      this.group.add(roof);
      // Eaves fascia.
      this.box(15.2, 0.3, 22.4, wood, sign * (PORTICO_HALF + 7.1), SIDE_HEIGHT - 0.1, 8.85 - 21.45 / 2, {
        castShadow: false,
      });
    }

    const centerRoof = new THREE.Mesh(hipRoofGeometry(21.2, 8.6, 3.4, 0.8), tile);
    centerRoof.position.set(0, CENTER_HEIGHT, 5.4);
    centerRoof.castShadow = true;
    this.group.add(centerRoof);
    this.box(22.2, 0.3, 9.4, wood, 0, CENTER_HEIGHT - 0.1, 5.4, { castShadow: false });
  }

  // --- observatory -------------------------------------------------------

  private buildObservatory(): void {
    const stone = this.materials.stoneLight();
    const domeMaterial = new THREE.MeshStandardMaterial({
      color: "#6f7a6a",
      roughness: 0.6,
      metalness: 0.35,
    });

    const drumHeight = 2.6;
    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(2.5, 2.6, drumHeight, 32),
      stone,
    );
    drum.position.set(0, CENTER_HEIGHT + 1.3, 5.2);
    drum.castShadow = true;
    this.group.add(drum);

    // Cornice ring.
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.75, 0.24, 32), stone);
    ring.position.set(0, CENTER_HEIGHT + drumHeight + 0.05, 5.2);
    this.group.add(ring);

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(2.55, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2),
      domeMaterial,
    );
    dome.position.set(0, CENTER_HEIGHT + drumHeight + 0.15, 5.2);
    dome.castShadow = true;
    this.group.add(dome);

    // Small lantern and finial.
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 0.5, 12), stone);
    lantern.position.set(0, CENTER_HEIGHT + drumHeight + 2.55, 5.2);
    this.group.add(lantern);
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.6, 8), this.materials.brass());
    finial.position.set(0, CENTER_HEIGHT + drumHeight + 3.05, 5.2);
    this.group.add(finial);

    // Slit window in the drum (a dome observatory typically has an opening).
    const slit = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.6), this.materials.glass());
    slit.position.set(0, CENTER_HEIGHT + 1.4, 5.2 + 2.56);
    this.group.add(slit);
  }

  // --- platform and steps ------------------------------------------------

  private buildPlatform(): void {
    const stone = this.materials.stoneLight();
    const platform = this.box(21.2, FLOOR_Y, 4.15, stone, 0, FLOOR_Y / 2, 10.925, { castShadow: false });
    platform.userData.walkable = true;
    const stepOne = this.box(21.2, 0.34, 0.4, stone, 0, 0.17, 13.2, { castShadow: false });
    stepOne.userData.walkable = true;
    const stepTwo = this.box(21.2, 0.18, 0.4, stone, 0, 0.09, 13.6, { castShadow: false });
    stepTwo.userData.walkable = true;
  }

  // --- courtyard props ---------------------------------------------------

  private buildTreesAndLamps(): void {
    const trunkMaterial = this.materials.trunk();
    const foliage = this.materials.foliage();

    const treePositions: [number, number, number][] = [
      [-23.2, 29.2, 1.35],
      [23.2, 29.2, 1.15],
      [-22.6, 22.6, 0.95],
      [23.4, 16.2, 0.9],
    ];
    for (const [x, z, scale] of treePositions) {
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22 * scale, 0.32 * scale, 3.2 * scale, 10),
        trunkMaterial,
      );
      trunk.position.set(x, 1.6 * scale, z);
      trunk.castShadow = true;
      this.group.add(trunk);
      for (let i = 0; i < 4; i += 1) {
        const blob = new THREE.Mesh(
          new THREE.IcosahedronGeometry((1.1 + Math.random() * 0.5) * scale, 1),
          foliage,
        );
        blob.position.set(
          x + (Math.random() - 0.5) * 1.4 * scale,
          (3.2 + Math.random() * 1.2) * scale,
          z + (Math.random() - 0.5) * 1.4 * scale,
        );
        blob.castShadow = true;
        this.group.add(blob);
      }
    }

    // Lamp posts.
    for (const [x, z] of [
      [-9.5, 21.5],
      [9.5, 21.5],
      [-21.5, 12.8],
      [21.5, 12.8],
    ]) {
      this.cylinder(0.09, 0.13, 4.2, 10, this.materials.iron(), x, 2.1, z);
      this.box(0.5, 0.6, 0.5, this.materials.iron(), x, 4.5, z);
      const glow = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.36), this.materials.lampGlow());
      glow.position.set(x, 4.48, z);
      this.group.add(glow);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.3, 4), this.materials.iron());
      cap.position.set(x, 4.95, z);
      cap.rotation.y = Math.PI / 4;
      this.group.add(cap);
    }
  }
}
