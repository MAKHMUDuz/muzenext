import { MAP_HEIGHT, MAP_WIDTH, TILE_SIZE } from "../constants/game";

export function checkWall(map: number[][], nextX: number, nextY: number): boolean {
  const halfWidth = 4;
  const feetY = nextY + 16;
  const corners = [
    [nextX - halfWidth, feetY - 4],
    [nextX + halfWidth, feetY - 4],
    [nextX - halfWidth, feetY + 2],
    [nextX + halfWidth, feetY + 2],
  ] as const;

  for (const [cornerX, cornerY] of corners) {
    const tileX = Math.floor(cornerX / TILE_SIZE);
    const tileY = Math.floor(cornerY / TILE_SIZE);

    if (
      tileX < 0 ||
      tileX >= MAP_WIDTH ||
      tileY < 0 ||
      tileY >= MAP_HEIGHT ||
      map[tileY][tileX] === 1
    ) {
      return true;
    }
  }

  return false;
}
