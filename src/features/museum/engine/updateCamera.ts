import { CAM_DEADZONE, CAM_LERP, MAP_HEIGHT, MAP_WIDTH, TILE_SIZE } from "../constants/game";
import { clamp } from "../utils/clamp";
import { magnitude } from "../utils/math";
import type { CameraState } from "../types/camera";
import type { PlayerState } from "../types/player";

interface UpdateCameraArgs {
  camera: CameraState;
  player: PlayerState;
  canvas: HTMLCanvasElement;
  currentSpeed: number;
  artworkApproach: number;
}

export function updateCamera({
  camera,
  player,
  canvas,
  currentSpeed,
  artworkApproach,
}: UpdateCameraArgs): void {
  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;

  let desiredX = player.x - canvasWidth / (2 * camera.zoom);
  let desiredY = player.y - canvasHeight / (2 * camera.zoom);

  desiredX = clamp(
    desiredX,
    0,
    MAP_WIDTH * TILE_SIZE - canvasWidth / camera.zoom,
  );
  desiredY = clamp(
    desiredY,
    0,
    MAP_HEIGHT * TILE_SIZE - canvasHeight / camera.zoom,
  );

  if (camera.panOffsetX !== undefined || camera.panOffsetY !== undefined) {
    desiredX += camera.panOffsetX ?? 0;
    desiredY += camera.panOffsetY ?? 0;

    const panLerp = 0.08;
    const panOffsetX = camera.panOffsetX ?? 0;
    const panOffsetY = camera.panOffsetY ?? 0;
    camera.panOffsetX = panOffsetX * (1 - panLerp);
    camera.panOffsetY = panOffsetY * (1 - panLerp);

    if (Math.abs(camera.panOffsetX) < 0.5) {
      camera.panOffsetX = undefined;
    }
    if (Math.abs(camera.panOffsetY) < 0.5) {
      camera.panOffsetY = undefined;
    }
  }

  camera.targetX = desiredX;
  camera.targetY = desiredY;

  const deltaX = camera.targetX - camera.x;
  const deltaY = camera.targetY - camera.y;
  const deadDistance = magnitude(deltaX, deltaY);

  if (deadDistance > CAM_DEADZONE / camera.zoom) {
    camera.x += deltaX * CAM_LERP;
    camera.y += deltaY * CAM_LERP;
  } else if (deadDistance > 1) {
    camera.x += deltaX * 0.03;
    camera.y += deltaY * 0.03;
  } else {
    camera.x += deltaX * CAM_LERP;
    camera.y += deltaY * CAM_LERP;
  }

  camera.targetZoom = 1 - currentSpeed * 0.01;
  if (artworkApproach > 0.1) {
    camera.targetZoom = 1 + artworkApproach * 0.08;
  }

  camera.targetZoom = clamp(camera.targetZoom, 0.96, 1.1);
  camera.zoom += (camera.targetZoom - camera.zoom) * 0.03;
}
