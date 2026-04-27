import { ROOM_AMBIENTS } from "../constants/colors";
import { TILE_SIZE } from "../constants/game";
import type { Artwork } from "../types/artwork";
import type { RoomDefinition } from "../types/game";

export function drawRoomAmbientLighting(
  ctx: CanvasRenderingContext2D,
  rooms: RoomDefinition[],
): void {
  rooms.forEach((room) => {
    const ambient = ROOM_AMBIENTS[room.name];
    if (!ambient) {
      return;
    }

    ctx.fillStyle = `rgba(${ambient.color}, ${ambient.alpha})`;
    ctx.fillRect(
      room.x * TILE_SIZE,
      room.y * TILE_SIZE,
      room.width * TILE_SIZE,
      room.height * TILE_SIZE,
    );
  });
}

export function drawArtworkSpotlights(
  ctx: CanvasRenderingContext2D,
  artworks: Artwork[],
): void {
  artworks.forEach((artwork) => {
    const artworkX = artwork.x * TILE_SIZE + TILE_SIZE / 2;
    const artworkY = artwork.y * TILE_SIZE;
    const spotlight = ctx.createRadialGradient(
      artworkX,
      artworkY,
      0,
      artworkX,
      artworkY + 20,
      TILE_SIZE * 1.2,
    );

    spotlight.addColorStop(0, "rgba(255, 248, 230, 0.12)");
    spotlight.addColorStop(0.5, "rgba(255, 248, 230, 0.04)");
    spotlight.addColorStop(1, "rgba(255, 248, 230, 0)");

    ctx.fillStyle = spotlight;
    ctx.fillRect(
      artworkX - TILE_SIZE * 1.2,
      artworkY - TILE_SIZE * 0.5,
      TILE_SIZE * 2.4,
      TILE_SIZE * 2,
    );
  });
}
