import { COLORS } from "../constants/colors";
import { TILE_SIZE } from "../constants/game";
import type { Decoration } from "../types/decoration";

export function drawDecoration(
  ctx: CanvasRenderingContext2D,
  decoration: Decoration,
): void {
  const pixelX = decoration.x * TILE_SIZE;
  const pixelY = decoration.y * TILE_SIZE;
  const centerX = pixelX + TILE_SIZE / 2;

  if (decoration.type === "bench") {
    ctx.fillStyle = COLORS.bench;
    ctx.fillRect(pixelX + 4, pixelY + 16, TILE_SIZE - 8, 12);
    ctx.fillStyle = "#666";
    ctx.fillRect(pixelX + 6, pixelY + 18, 2, 10);
    ctx.fillRect(pixelX + TILE_SIZE - 8, pixelY + 18, 2, 10);
    return;
  }

  if (decoration.type === "stanchion") {
    ctx.fillStyle = "#dcdcdc";
    ctx.fillRect(pixelX + 15, pixelY + 16, 2, 16);
    ctx.fillStyle = "#999";
    ctx.beginPath();
    ctx.ellipse(centerX, pixelY + 32, 5, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    if (decoration.rope === "right") {
      ctx.strokeStyle = "#444";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pixelX + 16, pixelY + 18);
      ctx.quadraticCurveTo(
        pixelX + 16 + TILE_SIZE / 2,
        pixelY + 26,
        pixelX + 16 + TILE_SIZE,
        pixelY + 18,
      );
      ctx.stroke();
    }
    return;
  }

  if (decoration.type === "plant") {
    ctx.fillStyle = "#1c1a17";
    ctx.fillRect(pixelX + 12, pixelY + 28, 8, 16);
    ctx.fillStyle = COLORS.plant;
    ctx.beginPath();
    ctx.arc(pixelX + 16, pixelY + 20, 10, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (decoration.type === "double_door") {
    ctx.fillStyle = COLORS.door;
    if (decoration.rotation === 1) {
      ctx.fillRect(pixelX, pixelY - 4, TILE_SIZE, 6);
      ctx.fillRect(pixelX, pixelY + TILE_SIZE * 2 - 2, TILE_SIZE, 6);
    } else {
      ctx.fillRect(pixelX - 4, pixelY, 6, TILE_SIZE);
      ctx.fillRect(pixelX + TILE_SIZE * 2 - 2, pixelY, 6, TILE_SIZE);
    }
  }
}
