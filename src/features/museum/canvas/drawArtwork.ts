import { COLORS } from "../constants/colors";
import { TILE_SIZE } from "../constants/game";
import type { Artwork } from "../types/artwork";

interface DrawArtworkArgs {
  ctx: CanvasRenderingContext2D;
  artwork: Artwork;
  image: HTMLImageElement | null | undefined;
  isNear: boolean;
  isViewed: boolean;
  glowIntensity: number;
}

export function drawArtwork({
  ctx,
  artwork,
  image,
  isNear,
  isViewed,
  glowIntensity,
}: DrawArtworkArgs): void {
  const pixelX = artwork.x * TILE_SIZE;
  const pixelY = artwork.y * TILE_SIZE;

  if (artwork.displayType === "case") {
    ctx.save();
    if (glowIntensity > 0) {
      ctx.shadowColor = "rgba(201, 169, 98, 0.4)";
      ctx.shadowBlur = 10 * glowIntensity;
    }
    ctx.fillStyle = "#1e1c1a";
    ctx.fillRect(pixelX + 4, pixelY + 20, TILE_SIZE - 8, TILE_SIZE - 12);
    ctx.restore();

    if (image) {
      ctx.drawImage(image, pixelX + 12, pixelY + 2, TILE_SIZE - 24, TILE_SIZE - 10);
    } else {
      ctx.fillStyle = "#2a2520";
      ctx.fillRect(pixelX + 12, pixelY + 2, TILE_SIZE - 24, TILE_SIZE - 10);
      ctx.fillStyle = "#8b7355";
      ctx.font = "8px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(artwork.title.substring(0, 8), pixelX + TILE_SIZE / 2, pixelY + TILE_SIZE / 2 - 4);
    }

    ctx.fillStyle = "rgba(180, 210, 255, 0.08)";
    ctx.fillRect(pixelX + 6, pixelY + 2, TILE_SIZE - 12, TILE_SIZE - 4);

    if (isNear) {
      ctx.strokeStyle = `rgba(212, 175, 55, ${0.3 + glowIntensity * 0.5})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(pixelX + 2, pixelY + 4, TILE_SIZE - 4, TILE_SIZE - 4);
    }
  } else {
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = isNear
      ? `rgba(212, 175, 55, ${0.7 + glowIntensity * 0.3})`
      : COLORS.frame;
    ctx.fillRect(pixelX, pixelY - 10, TILE_SIZE, TILE_SIZE);
    ctx.restore();

    ctx.fillStyle = "#c9a962";
    ctx.fillRect(pixelX + 3, pixelY - 7, TILE_SIZE - 6, TILE_SIZE - 6);

    if (image) {
      ctx.drawImage(image, pixelX + 6, pixelY - 4, TILE_SIZE - 12, TILE_SIZE - 12);
    } else {
      ctx.fillStyle = "#3a3530";
      ctx.fillRect(pixelX + 6, pixelY - 4, TILE_SIZE - 12, TILE_SIZE - 12);
      ctx.fillStyle = "#8b7355";
      ctx.font = "7px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(artwork.title.substring(0, 10), pixelX + TILE_SIZE / 2, pixelY + TILE_SIZE / 2 - 8);
    }

    if (glowIntensity > 0.1) {
      ctx.strokeStyle = `rgba(212, 175, 55, ${glowIntensity * 0.6})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(pixelX - 2, pixelY - 12, TILE_SIZE + 4, TILE_SIZE + 4);
    }
  }

  if (isViewed) {
    ctx.fillStyle = "#4a7c59";
    ctx.beginPath();
    ctx.arc(pixelX + TILE_SIZE - 8, pixelY - 2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 6px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("✓", pixelX + TILE_SIZE - 8, pixelY);
  }

  // Draw floating name label above artwork when near
  if (isNear) {
    const centerX = pixelX + TILE_SIZE / 2;
    const labelY = pixelY - 24;

    ctx.save();
    ctx.textAlign = "center";

    // Title
    ctx.font = "bold 11px 'Cinzel', Georgia, serif";
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 1;
    ctx.fillText(artwork.title, centerX, labelY);

    // Artist + year
    ctx.font = "italic 9px 'Playfair Display', Georgia, serif";
    ctx.fillStyle = "#c9a962";
    ctx.shadowBlur = 4;
    const artistText = artwork.artist + (artwork.year ? `, ${artwork.year}` : "");
    ctx.fillText(artistText, centerX, labelY + 13);

    ctx.restore();
  }
}
