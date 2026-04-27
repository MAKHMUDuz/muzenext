import {
  MAP_HEIGHT,
  MAP_WIDTH,
  PARTICLE_COUNT,
  TILE_SIZE,
} from "../constants/game";
import {
  ARTWORK_TILE,
  FLOOR_TILE,
  ROOM_FLOOR_TILE,
  WALL_TILE,
} from "../constants/map";
import { artworksData } from "../data/artworks";
import { buildStaticDecorations } from "../data/decorations";
import { NPC_PRESETS, NPC_SPAWNS } from "../data/npcs";
import { GALLERY_ROOMS } from "../data/rooms";
import type { Decoration } from "../types/decoration";
import type { GameWorld } from "../types/game";
import type { Particle } from "../types/particle";

function createBorderedMap(): number[][] {
  const map: number[][] = [];

  for (let y = 0; y < MAP_HEIGHT; y += 1) {
    const row: number[] = [];

    for (let x = 0; x < MAP_WIDTH; x += 1) {
      row.push(
        x === 0 || x === MAP_WIDTH - 1 || y === 0 || y === MAP_HEIGHT - 1
          ? WALL_TILE
          : FLOOR_TILE,
      );
    }

    map.push(row);
  }

  return map;
}

function carveRoom(
  map: number[][],
  decorations: Decoration[],
  x: number,
  y: number,
  width: number,
  height: number,
): void {
  for (let row = y; row < y + height; row += 1) {
    for (let column = x; column < x + width; column += 1) {
      map[row][column] =
        row === y ||
        row === y + height - 1 ||
        column === x ||
        column === x + width - 1
          ? WALL_TILE
          : ROOM_FLOOR_TILE;
    }
  }

  const midY = y + Math.floor(height / 2);
  const midX = x + Math.floor(width / 2);

  if (x + width < MAP_WIDTH - 2) {
    map[midY][x + width - 1] = ROOM_FLOOR_TILE;
    map[midY + 1][x + width - 1] = ROOM_FLOOR_TILE;
    decorations.push({
      type: "double_door",
      x: x + width - 1,
      y: midY,
      rotation: 1,
    });
  }

  if (x > 2) {
    map[midY][x] = ROOM_FLOOR_TILE;
    map[midY + 1][x] = ROOM_FLOOR_TILE;
    decorations.push({
      type: "double_door",
      x,
      y: midY,
      rotation: 1,
    });
  }

  if (y + height < MAP_HEIGHT - 2) {
    map[y + height - 1][midX] = ROOM_FLOOR_TILE;
    map[y + height - 1][midX + 1] = ROOM_FLOOR_TILE;
    decorations.push({
      type: "double_door",
      x: midX,
      y: y + height - 1,
      rotation: 0,
    });
  }

  if (y > 2) {
    map[y][midX] = ROOM_FLOOR_TILE;
    map[y][midX + 1] = ROOM_FLOOR_TILE;
    decorations.push({
      type: "double_door",
      x: midX,
      y,
      rotation: 0,
    });
  }
}

function createParticles(): Particle[] {
  return Array.from({ length: PARTICLE_COUNT }, () => ({
    x: Math.random() * MAP_WIDTH * TILE_SIZE,
    y: Math.random() * MAP_HEIGHT * TILE_SIZE,
    speed: 0.03 + Math.random() * 0.06,
    size: 0.5 + Math.random() * 1,
    opacity: Math.random() * 0.08,
  }));
}

export function buildMuseumWorld(): GameWorld {
  const map = createBorderedMap();
  const decorations: Decoration[] = [];

  for (const room of GALLERY_ROOMS) {
    carveRoom(map, decorations, room.x, room.y, room.width, room.height);
  }

  for (let y = 13; y <= 15; y += 1) {
    for (let x = 2; x < 43; x += 1) {
      if (map[y][x] !== WALL_TILE) {
        map[y][x] = FLOOR_TILE;
      }
    }
  }

  for (let y = 25; y <= 26; y += 1) {
    for (let x = 2; x < 43; x += 1) {
      if (map[y][x] !== WALL_TILE) {
        map[y][x] = FLOOR_TILE;
      }
    }
  }

  for (let y = 16; y < MAP_HEIGHT - 1; y += 1) {
    for (let x = 20; x < 24; x += 1) {
      if (map[y][x] !== WALL_TILE) {
        map[y][x] = FLOOR_TILE;
      }
    }
  }

  decorations.push(...buildStaticDecorations());

  for (const artwork of artworksData) {
    if (artwork.displayType !== "case") {
      map[artwork.y][artwork.x] = ARTWORK_TILE;
    }
  }

  const npcs = NPC_SPAWNS.map((spawn, index) => {
    const preset = NPC_PRESETS[index % NPC_PRESETS.length];

    return {
      x: spawn.x * TILE_SIZE,
      y: spawn.y * TILE_SIZE,
      dir: "down" as const,
      type: preset.type,
      frame: 0,
      moving: false,
      timer: 0,
      state: "idle" as const,
      stateTimer: Math.random() * 120,
      speed: 0.25 + Math.random() * 0.15,
      targetX: 0,
      targetY: 0,
      path: [],
      pathIndex: 0,
      idleSwayOffset: Math.random() * Math.PI * 2,
      skinColor: preset.skin,
      hairColor: preset.hair,
      shirtColor: preset.shirt,
      pantsColor: preset.pants,
      failedPathTimer: 0,
    };
  });

  return {
    map,
    decorations,
    particles: createParticles(),
    npcs,
  };
}
