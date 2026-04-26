export type FacingDirection = "up" | "down" | "left" | "right";

export interface GridPoint {
  x: number;
  y: number;
}

export interface PlayerState {
  x: number;
  y: number;
  targetX: number | null;
  targetY: number | null;
  moving: boolean;
  direction: FacingDirection;
  targetDirection: FacingDirection;
  frame: number;
  path: GridPoint[];
  vx: number;
  vy: number;
  maxSpeed: number;
  directionTimer: number;
}
