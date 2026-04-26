import type { CameraState } from "../types/camera";
import type { PlayerState } from "../types/player";

export const TILE_SIZE = 48;
export const MAP_WIDTH = 50;
export const MAP_HEIGHT = 36;

export const MAX_WALK_SPEED = 1.8;
export const MAX_RUN_SPEED = 3.2;
export const PLAYER_ACCEL = 0.12;
export const DECEL_DAMPING = 0.92;
export const INTERACTION_DISTANCE = 85;

export const CAM_LERP = 0.06;
export const CAM_DEADZONE = 60;

export const PARTICLE_COUNT = 60;

export function createInitialPlayerState(): PlayerState {
  return {
    x: 22 * TILE_SIZE,
    y: 15 * TILE_SIZE,
    targetX: null,
    targetY: null,
    moving: false,
    direction: "down",
    targetDirection: "down",
    frame: 0,
    path: [],
    vx: 0,
    vy: 0,
    maxSpeed: MAX_WALK_SPEED,
    directionTimer: 0,
  };
}

export function createInitialCameraState(): CameraState {
  return {
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    zoom: 1,
    targetZoom: 1,
  };
}
