import {
  DECEL_DAMPING,
  MAX_RUN_SPEED,
  MAX_WALK_SPEED,
  PLAYER_ACCEL,
  TILE_SIZE,
} from "../constants/game";
import type { PlayerState } from "../types/player";
import { magnitude } from "../utils/math";
import { checkWall } from "./collision";

interface UpdatePlayerArgs {
  player: PlayerState;
  keys: Record<string, boolean>;
  map: number[][];
}

export interface UpdatePlayerResult {
  currentSpeed: number;
}

export function updatePlayer({
  player,
  keys,
  map,
}: UpdatePlayerArgs): UpdatePlayerResult {
  player.maxSpeed =
    player.targetX !== null && player.targetY !== null
      ? MAX_RUN_SPEED
      : MAX_WALK_SPEED;

  let ax = 0;
  let ay = 0;
  const hasKeyInput =
    keys.w ||
    keys.s ||
    keys.a ||
    keys.d;

  if (hasKeyInput && player.targetX !== null) {
    player.targetX = null;
    player.targetY = null;
    player.path = [];
  }

  if (keys.w) {
    ay = -PLAYER_ACCEL;
    player.targetDirection = "up";
  } else if (keys.s) {
    ay = PLAYER_ACCEL;
    player.targetDirection = "down";
  }

  if (keys.a) {
    ax = -PLAYER_ACCEL;
    player.targetDirection = "left";
  } else if (keys.d) {
    ax = PLAYER_ACCEL;
    player.targetDirection = "right";
  }

  if (ax !== 0 || ay !== 0) {
    const accelerationMagnitude = magnitude(ax, ay);
    ax = (ax / accelerationMagnitude) * PLAYER_ACCEL;
    ay = (ay / accelerationMagnitude) * PLAYER_ACCEL;
    player.vx += ax;
    player.vy += ay;
  }

  player.vx *= DECEL_DAMPING;
  player.vy *= DECEL_DAMPING;

  if (Math.abs(player.vx) < 0.01) {
    player.vx = 0;
  }
  if (Math.abs(player.vy) < 0.01) {
    player.vy = 0;
  }

  const velocityMagnitude = magnitude(player.vx, player.vy);
  if (velocityMagnitude > player.maxSpeed) {
    player.vx = (player.vx / velocityMagnitude) * player.maxSpeed;
    player.vy = (player.vy / velocityMagnitude) * player.maxSpeed;
  }

  if (player.targetX !== null && player.targetY !== null) {
    const deltaX = player.targetX - player.x;
    const deltaY = player.targetY - player.y;
    const distanceToTarget = magnitude(deltaX, deltaY);

    if (distanceToTarget < 3) {
      player.x = player.targetX;
      player.y = player.targetY;

      if (player.path.length > 1) {
        player.path.shift();
        player.targetX = player.path[0].x * TILE_SIZE + TILE_SIZE / 2;
        player.targetY = player.path[0].y * TILE_SIZE + TILE_SIZE / 2;
      } else {
        player.targetX = null;
        player.targetY = null;
        player.path = [];
        player.moving = false;
        player.vx = 0;
        player.vy = 0;
      }
    } else {
      player.vx = (deltaX / distanceToTarget) * player.maxSpeed;
      player.vy = (deltaY / distanceToTarget) * player.maxSpeed;
      player.moving = true;
      player.targetDirection =
        Math.abs(player.vx) > Math.abs(player.vy)
          ? player.vx > 0
            ? "right"
            : "left"
          : player.vy > 0
            ? "down"
            : "up";
    }
  }

  player.moving = Math.abs(player.vx) > 0.08 || Math.abs(player.vy) > 0.08;

  if (player.moving && player.direction !== player.targetDirection) {
    player.directionTimer += 1;

    if (player.directionTimer >= 2) {
      player.direction = player.targetDirection;
      player.directionTimer = 0;
    }
  } else {
    player.directionTimer = 0;
  }

  if (!checkWall(map, player.x + player.vx, player.y)) {
    player.x += player.vx;
  } else {
    player.vx = 0;
  }

  if (!checkWall(map, player.x, player.y + player.vy)) {
    player.y += player.vy;
  } else {
    player.vy = 0;
  }

  const currentSpeed = magnitude(player.vx, player.vy);
  player.frame = player.moving
    ? (player.frame + 0.08 + currentSpeed * 0.08) % 4
    : 0;

  return { currentSpeed };
}
