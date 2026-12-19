/**
 * Shared, deterministic world layout constants. The Three.js engine, the
 * collision solver, the mini-map and the UI all read from this file so that a
 * hotspot position can never drift away from the wall it belongs to.
 */

export interface Rect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

const DOOR_HALF = 1.72;

export const WORLD = {
  eyeHeight: 1.68,
  playerRadius: 0.36,
  fov: 62,
  start: { x: 0, z: 29.6, yaw: 0, pitch: 0.09 },
  /** Outer walkable limits (invisible boundary flush with the courtyard walls). */
  bounds: { minX: -25.4, maxX: 25.4, minZ: -11.6, maxZ: 33.5 } as Rect,
  courtyard: { minX: -26, maxX: 26, minZ: 8.2, maxZ: 34 } as Rect,
  portico: { minX: -10.3, maxX: 10.3, minZ: 9.2, maxZ: 12.95 },
  lobby: { minX: -7.5, maxX: 7.5, minZ: 0, maxZ: 9.2, height: 5.4 } as Rect & {
    height: number;
  },
  gallery: { minX: -13, maxX: 13, minZ: -12, maxZ: 0, height: 5.8 } as Rect & {
    height: number;
  },
  /** Central doorway through the façade (must match collider gaps). */
  door: { halfWidth: 1.72, zMin: 8.0, zMax: 9.8, height: 4.3 },
  /** Opening between lobby and gallery. */
  galleryOpeningHalfWidth: 3.0,
  /** Front-row portico piers (collision circles and visual columns). */
  porticoPierXs: [-9.5833, -5.75, -1.9167, 1.9167, 5.75, 9.5833],
  porticoPierZ: 12.45,
  porticoPierRadius: 0.62,
  /** AABBs used by the collision solver (walls, desks, display cases). */
  colliders: [
    // Courtyard boundary walls
    { minX: -27, maxX: -25.6, minZ: -15, maxZ: 36 },
    { minX: 25.6, maxX: 27, minZ: -15, maxZ: 36 },
    { minX: -27, maxX: 27, minZ: 34.2, maxZ: 36 },
    // Façade wall (front of lobby), leaving the doorway open between ±1.72
    { minX: -24.5, maxX: -DOOR_HALF, minZ: 7.8, maxZ: 9.85 },
    { minX: DOOR_HALF, maxX: 24.5, minZ: 7.8, maxZ: 9.85 },
    // Lobby side walls
    { minX: -8.3, maxX: -7.5, minZ: -0.4, maxZ: 9.9 },
    { minX: 7.5, maxX: 8.3, minZ: -0.4, maxZ: 9.9 },
    // Lobby back wall, leaving the gallery opening between ±3
    { minX: -8.3, maxX: -3.0, minZ: -0.4, maxZ: 0.05 },
    { minX: 3.0, maxX: 8.3, minZ: -0.4, maxZ: 0.05 },
    // Gallery side + back walls
    { minX: -14, maxX: -13, minZ: -13, maxZ: 0.3 },
    { minX: 13, maxX: 14, minZ: -13, maxZ: 0.3 },
    { minX: -14, maxX: 14, minZ: -13.2, maxZ: -12 },
    // Gallery front wall beside the opening
    { minX: -14, maxX: -3.0, minZ: -0.25, maxZ: 0.3 },
    { minX: 3.0, maxX: 14, minZ: -0.25, maxZ: 0.3 },
    // Lobby furniture
    { minX: -0.95, maxX: 0.95, minZ: 2.45, maxZ: 3.45 }, // archive desk
    { minX: -6.6, maxX: -5.4, minZ: 5.25, maxZ: 5.95 }, // easel
    { minX: -7.25, maxX: -5.95, minZ: 1.35, maxZ: 2.45 }, // 1934 display case
    { minX: 5.3, maxX: 6.75, minZ: 1.1, maxZ: 2.2 }, // 1937 map table
    // Gallery benches
    { minX: -5.6, maxX: -3.8, minZ: -5.75, maxZ: -5.2 },
    { minX: 3.8, maxX: 5.6, minZ: -5.75, maxZ: -5.2 },
    // Episode 1 stop stations (courtyard archive table, Ankara map table,
    // foundation stele, interior 1930–1932 exhibit table)
    { minX: -1.25, maxX: 1.25, minZ: 24.25, maxZ: 24.95 }, // 1926 archive table
    { minX: -9.6, maxX: -8.4, minZ: 22.65, maxZ: 23.35 }, // 1927–1928 journey stele
    { minX: 8.5, maxX: 9.5, minZ: 16.6, maxZ: 17.4 }, // foundation stele
    { minX: -1.2, maxX: 1.2, minZ: 3.95, maxZ: 4.75 }, // 1930–1932 exhibit table
  ] as Rect[],
  /** Circular colliders: portico piers, lamp posts, tree trunks. */
  circleColliders: [
    ...[-9.5833, -5.75, -1.9167, 1.9167, 5.75, 9.5833].map((x) => ({
      x,
      z: 12.45,
      r: 0.66,
    })),
    { x: -9.5, z: 21.5, r: 0.4 },
    { x: 9.5, z: 21.5, r: 0.4 },
    { x: -21.5, z: 12.8, r: 0.4 },
    { x: 21.5, z: 12.8, r: 0.4 },
    { x: -23.2, z: 29.2, r: 0.55 },
    { x: 23.2, z: 29.2, r: 0.55 },
    { x: -22.6, z: 22.6, r: 0.5 },
    { x: 23.4, z: 16.2, r: 0.5 },
  ],
} as const;

export type ZoneId = "exterior" | "lobby" | "gallery";

/** Interior floor and portico platform height above the courtyard. */
export const FLOOR_Y = 0.45;

/** Walkable floor height: courtyard 0, three steps up to the portico platform. */
export function groundHeightAt(_x: number, z: number): number {
  if (z <= 13.0) {
    return FLOOR_Y;
  }
  if (z >= 14.2) {
    return 0;
  }
  return (FLOOR_Y * (14.2 - z)) / 1.2;
}

/**
 * Zone lookup based on the walkable rectangles. The doorway strip and the
 * gallery opening are assigned to the room the visitor is entering so audio
 * and focus checks switch at the threshold.
 */
export function getZoneAt(x: number, z: number): ZoneId {
  if (z <= 0.05 && x >= -13 && x <= 13 && z >= -12) {
    return "gallery";
  }
  if (z > 0.05 && z <= 9.75 && x >= -7.6 && x <= 7.6) {
    return "lobby";
  }
  return "exterior";
}

export function clampToBounds(x: number, z: number, radius: number): { x: number; z: number } {
  return {
    x: Math.min(WORLD.bounds.maxX - radius, Math.max(WORLD.bounds.minX + radius, x)),
    z: Math.min(WORLD.bounds.maxZ - radius, Math.max(WORLD.bounds.minZ + radius, z)),
  };
}
