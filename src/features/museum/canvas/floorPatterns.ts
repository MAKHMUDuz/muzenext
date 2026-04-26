import { TILE_SIZE } from "../constants/game";

const floorPatternCache = new Map<string, CanvasPattern>();

export function createFloorPattern(
  ctx: CanvasRenderingContext2D,
  type: string,
): CanvasPattern | null {
  if (floorPatternCache.has(type)) {
    return floorPatternCache.get(type) ?? null;
  }

  const canvas = document.createElement("canvas");
  canvas.width = TILE_SIZE;
  canvas.height = TILE_SIZE;

  const patternContext = canvas.getContext("2d");
  if (!patternContext) {
    return null;
  }

  if (type === "marble") {
    patternContext.fillStyle = "#f5f0e6";
    patternContext.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
    patternContext.strokeStyle = "rgba(180, 175, 165, 0.25)";
    patternContext.lineWidth = 0.5;

    for (let index = 0; index < 5; index += 1) {
      patternContext.beginPath();
      const startX = Math.random() * TILE_SIZE;
      const startY = Math.random() * TILE_SIZE;
      patternContext.moveTo(startX, startY);

      for (let branch = 0; branch < 3; branch += 1) {
        patternContext.lineTo(
          startX + (Math.random() - 0.5) * 30,
          startY + (Math.random() - 0.5) * 30,
        );
      }

      patternContext.stroke();
    }
  }

  const pattern = patternContext.createPattern(canvas, "repeat");
  if (pattern) {
    floorPatternCache.set(type, pattern);
  }

  return pattern;
}
