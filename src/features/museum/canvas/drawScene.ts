import { COLORS } from "../constants/colors";
import { MAP_HEIGHT, MAP_WIDTH, TILE_SIZE } from "../constants/game";
import { GALLERY_ROOMS } from "../data/rooms";
import type { Artwork } from "../types/artwork";
import type { CameraState } from "../types/camera";
import type { Decoration } from "../types/decoration";
import type { Gender } from "../types/game";
import type { NPC } from "../types/npc";
import type { Particle } from "../types/particle";
import type { PlayerState } from "../types/player";
import { drawArtwork } from "./drawArtwork";
import { drawDecoration } from "./drawDecoration";
import { drawNPC } from "./drawNPC";
import { drawPlayer } from "./drawPlayer";
import { createFloorPattern } from "./floorPatterns";
import { drawArtworkSpotlights, drawRoomAmbientLighting } from "./lighting";

interface DrawSceneArgs {
  canvas: HTMLCanvasElement | null;
  camera: CameraState;
  map: number[][];
  decorations: Decoration[];
  artworks: Artwork[];
  npcs: NPC[];
  particles: Particle[];
  player: PlayerState;
  viewedArtworks: Set<number>;
  nearArtwork: Artwork | null;
  artworkApproach: number;
  loadedImages: Record<number, HTMLImageElement | null>;
  gender: Gender;
  frameNow: number;
}

export function drawScene({
  canvas,
  camera,
  map,
  decorations,
  artworks,
  npcs,
  particles,
  player,
  viewedArtworks,
  nearArtwork,
  artworkApproach,
  loadedImages,
  gender,
  frameNow,
}: DrawSceneArgs): void {
  const context = canvas?.getContext("2d");
  if (!context || !canvas) {
    return;
  }

  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;

  context.fillStyle = "#161412";
  context.fillRect(0, 0, canvasWidth, canvasHeight);

  context.save();
  context.scale(camera.zoom, camera.zoom);
  context.translate(-camera.x, -camera.y);

  const startColumn = Math.floor(camera.x / TILE_SIZE) - 1;
  const endColumn =
    startColumn + Math.ceil(canvasWidth / (TILE_SIZE * camera.zoom)) + 3;
  const startRow = Math.floor(camera.y / TILE_SIZE) - 1;
  const endRow =
    startRow + Math.ceil(canvasHeight / (TILE_SIZE * camera.zoom)) + 3;
  const floorPattern = createFloorPattern(context, "marble");

  for (let y = Math.max(0, startRow); y < Math.min(MAP_HEIGHT, endRow); y += 1) {
    for (
      let x = Math.max(0, startColumn);
      x < Math.min(MAP_WIDTH, endColumn);
      x += 1
    ) {
      const tile = map[y][x];
      const pixelX = x * TILE_SIZE;
      const pixelY = y * TILE_SIZE;

      if (tile === 0 || tile === 5) {
        context.fillStyle = floorPattern ?? COLORS.floorBase;
        context.fillRect(pixelX, pixelY, TILE_SIZE, TILE_SIZE);
      } else if (tile === 1) {
        const gradient = context.createLinearGradient(
          pixelX,
          pixelY,
          pixelX,
          pixelY + TILE_SIZE,
        );
        gradient.addColorStop(0, "#ffffff");
        gradient.addColorStop(0.7, COLORS.wall);
        gradient.addColorStop(1, "#ddd8cc");
        context.fillStyle = gradient;
        context.fillRect(pixelX, pixelY, TILE_SIZE, TILE_SIZE);
        context.fillStyle = "rgba(0,0,0,0.08)";
        context.fillRect(pixelX, pixelY + TILE_SIZE - 5, TILE_SIZE, 5);
        context.fillStyle = "rgba(0,0,0,0.03)";
        context.fillRect(pixelX, pixelY, TILE_SIZE, 3);
        context.fillRect(pixelX, pixelY, 3, TILE_SIZE);
      }
    }
  }

  drawRoomAmbientLighting(context, GALLERY_ROOMS);
  drawArtworkSpotlights(context, artworks);

  if (artworkApproach > 0.05) {
    context.fillStyle = `rgba(0, 0, 0, ${artworkApproach * 0.12})`;
    context.fillRect(
      camera.x,
      camera.y,
      canvasWidth / camera.zoom,
      canvasHeight / camera.zoom,
    );
  }

  const renderables: Array<{
    type: "dec" | "art" | "npc" | "player";
    y: number;
    data?: Decoration | Artwork | NPC;
  }> = [];

  decorations.forEach((decoration) => {
    renderables.push({
      type: "dec",
      data: decoration,
      y: decoration.y * TILE_SIZE + TILE_SIZE,
    });
  });

  artworks.forEach((artwork) => {
    renderables.push({
      type: "art",
      data: artwork,
      y: artwork.y * TILE_SIZE + TILE_SIZE,
    });
  });

  npcs.forEach((npc) => {
    renderables.push({ type: "npc", data: npc, y: npc.y + 16 });
  });

  renderables.push({ type: "player", y: player.y + 16 });

  renderables
    .sort((left, right) => left.y - right.y)
    .forEach((item) => {
      if (item.type === "dec") {
        drawDecoration(context, item.data as Decoration);
      } else if (item.type === "art") {
        const artwork = item.data as Artwork;
        drawArtwork({
          ctx: context,
          artwork,
          image: loadedImages[artwork.id],
          isNear: nearArtwork?.id === artwork.id,
          isViewed: viewedArtworks.has(artwork.id),
          glowIntensity: nearArtwork?.id === artwork.id ? artworkApproach : 0,
        });
      } else if (item.type === "npc") {
        drawNPC(context, item.data as NPC, frameNow);
      } else {
        drawPlayer({ ctx: context, player, gender });
      }
    });

  context.globalAlpha = 0.4;
  particles.forEach((particle) => {
    context.fillStyle = `rgba(255, 250, 240, ${particle.opacity})`;
    context.beginPath();
    context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    context.fill();
  });
  context.globalAlpha = 1;

  context.restore();
}
