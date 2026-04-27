import { INTERACTION_DISTANCE, TILE_SIZE } from "../constants/game";
import { artworksByRoom } from "../data/artworks";
import { ENTRY_HALL_NAME, GALLERY_ROOMS, MAIN_HALL_NAME } from "../data/rooms";
import type { Artwork } from "../types/artwork";
import { distance } from "../utils/math";

export function detectRoomName(tileX: number, tileY: number): string {
  const galleryRoom = GALLERY_ROOMS.find(
    (room) =>
      tileX >= room.detectMinX &&
      tileX <= room.detectMaxX &&
      tileY >= room.detectMinY &&
      tileY <= room.detectMaxY,
  );

  if (galleryRoom) {
    return galleryRoom.name;
  }

  if (tileY >= 12 && tileY <= 15) {
    return MAIN_HALL_NAME;
  }

  return ENTRY_HALL_NAME;
}

export function findNearbyArtwork(
  playerX: number,
  playerY: number,
  roomName: string,
): Artwork | null {
  const roomArtworks = artworksByRoom[roomName] ?? [];
  const hallArtworks =
    roomName === MAIN_HALL_NAME ? [] : artworksByRoom[MAIN_HALL_NAME] ?? [];

  for (const artwork of [...roomArtworks, ...hallArtworks]) {
    const artworkX = artwork.x * TILE_SIZE + TILE_SIZE / 2;
    const artworkY = artwork.y * TILE_SIZE + TILE_SIZE / 2;

    if (distance(playerX, playerY, artworkX, artworkY) < INTERACTION_DISTANCE) {
      return artwork;
    }
  }

  return null;
}
