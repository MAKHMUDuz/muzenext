import type { Rect } from "../data/world";

export interface CircleCollider {
  x: number;
  z: number;
  r: number;
}

/**
 * Resolves a circle (the visitor) against axis-aligned boxes and circular
 * obstacles. Movement is applied axis by axis so sliding along walls feels
 * natural, and the solver never tunnels through a collider at walking speed.
 */
export class CollisionSolver {
  constructor(
    private readonly rects: readonly Rect[],
    private readonly circles: readonly CircleCollider[],
    private readonly radius: number,
  ) {}

  /** Returns the resolved position after attempting to move by (dx, dz). */
  resolve(x: number, z: number, dx: number, dz: number): { x: number; z: number } {
    let nextX = x + dx;
    let nextZ = z;
    if (this.hits(nextX, nextZ)) {
      nextX = x;
    }
    nextZ = z + dz;
    if (this.hits(nextX, nextZ)) {
      nextZ = z;
      // Try sliding on the other axis only when no movement happened at all.
      if (nextX === x) {
        return { x, z };
      }
    }
    return this.pushOutOfCircles(nextX, nextZ);
  }

  hits(x: number, z: number): boolean {
    const r = this.radius;
    for (const rect of this.rects) {
      if (
        x > rect.minX - r &&
        x < rect.maxX + r &&
        z > rect.minZ - r &&
        z < rect.maxZ + r
      ) {
        return true;
      }
    }
    for (const circle of this.circles) {
      const dx = x - circle.x;
      const dz = z - circle.z;
      const min = circle.r + r;
      if (dx * dx + dz * dz < min * min) {
        return true;
      }
    }
    return false;
  }

  private pushOutOfCircles(x: number, z: number): { x: number; z: number } {
    let px = x;
    let pz = z;
    for (const circle of this.circles) {
      const dx = px - circle.x;
      const dz = pz - circle.z;
      const min = circle.r + this.radius;
      const distance = Math.hypot(dx, dz);
      if (distance < min && distance > 1e-6) {
        const push = (min - distance) / distance;
        px += dx * push;
        pz += dz * push;
      }
    }
    return { x: px, z: pz };
  }
}
