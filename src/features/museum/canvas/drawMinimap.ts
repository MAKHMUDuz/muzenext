import { MAP_HEIGHT, MAP_WIDTH, TILE_SIZE } from "../constants/game";
import { GALLERY_ROOMS, MAIN_HALL_LABEL } from "../data/rooms";
import type { Artwork } from "../types/artwork";
import type { NPC } from "../types/npc";
import type { PlayerState } from "../types/player";

interface MapCanvasStateArgs {
  map: number[][];
  viewedArtworks: Set<number>;
  npcs: NPC[];
  player: PlayerState;
  artworks: Artwork[];
}

interface BackgroundCacheRef {
  current: HTMLCanvasElement | null;
}

export function buildMapBackgroundCanvas(
  width: number,
  height: number,
  map: number[][],
  isExpanded: boolean,
): HTMLCanvasElement {
  const background = document.createElement("canvas");
  background.width = width;
  background.height = height;

  const context = background.getContext("2d");
  if (!context) {
    return background;
  }

  context.fillStyle = "#121110";
  context.fillRect(0, 0, width, height);

  const scale = width / (MAP_WIDTH * TILE_SIZE);

  for (let y = 0; y < MAP_HEIGHT; y += 1) {
    for (let x = 0; x < MAP_WIDTH; x += 1) {
      if (map[y][x] === 1) {
        context.fillStyle = "#3a352d";
      } else if (map[y][x] === 0 || map[y][x] === 5) {
        context.fillStyle = "#2a2722";
      } else {
        continue;
      }

      context.fillRect(
        x * TILE_SIZE * scale,
        y * TILE_SIZE * scale,
        TILE_SIZE * scale + 0.5,
        TILE_SIZE * scale + 0.5,
      );
    }
  }

  if (isExpanded) {
    context.textAlign = "center";
    context.textBaseline = "middle";

    GALLERY_ROOMS.forEach((room) => {
      const centerX = (room.x + room.width / 2) * TILE_SIZE * scale;
      const centerY = (room.y + room.height / 2) * TILE_SIZE * scale;
      context.fillStyle = "rgba(180, 165, 140, 0.04)";
      context.fillRect(
        room.x * TILE_SIZE * scale,
        room.y * TILE_SIZE * scale,
        room.width * TILE_SIZE * scale,
        room.height * TILE_SIZE * scale,
      );
      context.font = `${width > 300 ? 11 : 10}px Georgia, serif`;
      context.fillStyle = `rgba(180, 165, 140, ${width > 300 ? 0.5 : 0.45})`;
      context.fillText(room.mapLabel, centerX, centerY);
    });

    context.font = `${width > 300 ? 10 : 9}px Georgia, serif`;
    context.fillStyle = "rgba(180, 165, 140, 0.35)";
    context.fillText(
      MAIN_HALL_LABEL,
      (MAP_WIDTH / 2) * TILE_SIZE * scale,
      14 * TILE_SIZE * scale,
    );
  }

  return background;
}

export function drawMinimap(
  canvas: HTMLCanvasElement | null,
  backgroundRef: BackgroundCacheRef,
  state: MapCanvasStateArgs,
): void {
  const context = canvas?.getContext("2d");
  if (!context || !canvas) {
    return;
  }

  const width = canvas.width;
  const height = canvas.height;
  const isExpanded = width > 300;

  if (!backgroundRef.current || backgroundRef.current.width !== width) {
    backgroundRef.current = buildMapBackgroundCanvas(
      width,
      height,
      state.map,
      isExpanded,
    );
  }

  context.drawImage(backgroundRef.current, 0, 0);

  const scale = width / (MAP_WIDTH * TILE_SIZE);
  const artworkDotSize = isExpanded ? 4 : 2.5;
  const playerDotSize = isExpanded ? 6 : 4;

  state.artworks.forEach((artwork) => {
    context.fillStyle = state.viewedArtworks.has(artwork.id) ? "#4a7c59" : "#a83c3c";
    context.beginPath();
    context.arc(
      artwork.x * TILE_SIZE * scale,
      artwork.y * TILE_SIZE * scale,
      artworkDotSize,
      0,
      Math.PI * 2,
    );
    context.fill();
  });

  state.npcs.forEach((npc) => {
    context.fillStyle = "#6688aa";
    context.beginPath();
    context.arc(npc.x * scale, npc.y * scale, isExpanded ? 3 : 2, 0, Math.PI * 2);
    context.fill();
  });

  context.shadowColor = "#00e5ff";
  context.shadowBlur = isExpanded ? 8 : 4;
  context.fillStyle = "#00e5ff";
  context.beginPath();
  context.arc(
    state.player.x * scale,
    state.player.y * scale,
    playerDotSize,
    0,
    Math.PI * 2,
  );
  context.fill();
  context.shadowBlur = 0;

  if (isExpanded) {
    const legendY = height - 20;
    context.font = "9px Georgia, serif";
    context.fillStyle = "#00e5ff";
    context.beginPath();
    context.arc(15, legendY, 4, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "rgba(200, 200, 200, 0.5)";
    context.textAlign = "left";
    context.fillText("Siz", 24, legendY + 3);
    context.fillStyle = "#4a7c59";
    context.beginPath();
    context.arc(60, legendY, 4, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "rgba(200, 200, 200, 0.5)";
    context.fillText("Görüldü", 69, legendY + 3);
    context.fillStyle = "#a83c3c";
    context.beginPath();
    context.arc(125, legendY, 4, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "rgba(200, 200, 200, 0.5)";
    context.fillText("Keşfedilmedi", 134, legendY + 3);
  }
}
