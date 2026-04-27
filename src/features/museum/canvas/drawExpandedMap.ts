import type { Artwork } from "../types/artwork";
import type { NPC } from "../types/npc";
import type { PlayerState } from "../types/player";
import { buildMapBackgroundCanvas } from "./drawMinimap";
import {
  EXPANDED_MAP_CANVAS_HEIGHT,
  EXPANDED_MAP_CANVAS_WIDTH,
} from "../constants/ui";
import { MAP_WIDTH, TILE_SIZE } from "../constants/game";

interface BackgroundCacheRef {
  current: HTMLCanvasElement | null;
}

interface ExpandedMapState {
  map: number[][];
  viewedArtworks: Set<number>;
  npcs: NPC[];
  player: PlayerState;
  artworks: Artwork[];
}

export function drawExpandedMap(
  canvas: HTMLCanvasElement | null,
  backgroundRef: BackgroundCacheRef,
  state: ExpandedMapState,
): void {
  const context = canvas?.getContext("2d");
  if (!context || !canvas) {
    return;
  }

  if (!backgroundRef.current) {
    backgroundRef.current = buildMapBackgroundCanvas(
      EXPANDED_MAP_CANVAS_WIDTH,
      EXPANDED_MAP_CANVAS_HEIGHT,
      state.map,
      true,
    );
  }

  context.drawImage(backgroundRef.current, 0, 0);

  const scale = EXPANDED_MAP_CANVAS_WIDTH / (MAP_WIDTH * TILE_SIZE);

  state.artworks.forEach((artwork) => {
    context.fillStyle = state.viewedArtworks.has(artwork.id) ? "#4a7c59" : "#a83c3c";
    context.beginPath();
    context.arc(artwork.x * TILE_SIZE * scale, artwork.y * TILE_SIZE * scale, 4, 0, Math.PI * 2);
    context.fill();
  });

  state.npcs.forEach((npc) => {
    context.fillStyle = "#6688aa";
    context.beginPath();
    context.arc(npc.x * scale, npc.y * scale, 3, 0, Math.PI * 2);
    context.fill();
  });

  context.shadowColor = "#00e5ff";
  context.shadowBlur = 10;
  context.fillStyle = "#00e5ff";
  context.beginPath();
  context.arc(state.player.x * scale, state.player.y * scale, 6, 0, Math.PI * 2);
  context.fill();
  context.shadowBlur = 0;

  const legendY = EXPANDED_MAP_CANVAS_HEIGHT - 22;
  context.font = "10px Georgia, serif";
  context.fillStyle = "#00e5ff";
  context.beginPath();
  context.arc(18, legendY, 4, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "rgba(200, 200, 200, 0.55)";
  context.textAlign = "left";
  context.fillText("Konumunuz", 28, legendY + 3);
  context.fillStyle = "#4a7c59";
  context.beginPath();
  context.arc(110, legendY, 4, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "rgba(200, 200, 200, 0.55)";
  context.fillText("Görüldü", 120, legendY + 3);
  context.fillStyle = "#a83c3c";
  context.beginPath();
  context.arc(185, legendY, 4, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "rgba(200, 200, 200, 0.55)";
  context.fillText("Keşfedilmedi", 195, legendY + 3);
  context.fillStyle = "#6688aa";
  context.beginPath();
  context.arc(290, legendY, 4, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "rgba(200, 200, 200, 0.55)";
  context.fillText("Müze Rehberi", 300, legendY + 3);
}
