import type { CameraState } from "../types/camera";

const ASPECT_RATIO = 16 / 9;
const TARGET_WIDTH = 1920;
const TARGET_HEIGHT = 1080;

export function resizeCanvasToViewport(canvas: HTMLCanvasElement): void {
  canvas.width = TARGET_WIDTH;
  canvas.height = TARGET_HEIGHT;
}

export function getCanvasStyle(): {
  width: string;
  height: string;
  objectFit: string;
} {
  const windowAspect = window.innerWidth / window.innerHeight;
  const targetAspect = ASPECT_RATIO;

  if (windowAspect > targetAspect) {
    return {
      width: `${window.innerHeight * targetAspect}px`,
      height: "100%",
      objectFit: "none",
    };
  }

  return {
    width: "100%",
    height: `${window.innerWidth / targetAspect}px`,
    objectFit: "none",
  };
}

export function getWorldCoordinatesFromPointer(
  clientX: number,
  clientY: number,
  rect: DOMRect,
  camera: CameraState,
  canvasWidth: number,
  canvasHeight: number,
): { worldX: number; worldY: number } {
  const clickX = (clientX - rect.left) * (canvasWidth / rect.width);
  const clickY = (clientY - rect.top) * (canvasHeight / rect.height);

  return {
    worldX: clickX / camera.zoom + camera.x,
    worldY: clickY / camera.zoom + camera.y,
  };
}
