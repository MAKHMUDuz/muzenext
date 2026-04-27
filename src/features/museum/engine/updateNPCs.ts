import { MAP_HEIGHT, MAP_WIDTH, TILE_SIZE } from "../constants/game";
import { artworksData } from "../data/artworks";
import { NPC_PLAYER_DIALOGUES, NPCS_SPEECHES } from "../data/dialogues";
import type { NPC } from "../types/npc";
import type { PlayerState } from "../types/player";
import { distance, pickRandom } from "../utils/math";
import { checkWall } from "./collision";
import { findPath } from "./pathfinding";

interface UpdateNPCsArgs {
  npcs: NPC[];
  player: PlayerState;
  map: number[][];
}

const IDLE_DIRECTIONS = ["up", "down", "left", "right"] as const;

export function updateNPCs({ npcs, player, map }: UpdateNPCsArgs): void {
  npcs.forEach((npc, npcIndex) => {
    npc.stateTimer += 1;

    if (npc.speechTimer && npc.speechTimer > 0) {
      npc.speechTimer -= 1;
    }

    if (npc.failedPathTimer > 0) {
      npc.failedPathTimer -= 1;
    }

    const distanceToPlayer = distance(npc.x, npc.y, player.x, player.y);
    if (distanceToPlayer < 60 && npc.state !== "talking" && Math.random() < 0.008) {
      npc.state = "talking";
      npc.stateTimer = 0;
      npc.speechText = pickRandom(NPC_PLAYER_DIALOGUES);
      npc.speechTimer = 300;
      npc.dir = player.x < npc.x ? "left" : "right";
    }

    const avoidOtherNPCs = (nextX: number, nextY: number): boolean => {
      for (let index = 0; index < npcs.length; index += 1) {
        if (index === npcIndex) {
          continue;
        }

        const otherNpc = npcs[index];
        if (distance(nextX, nextY, otherNpc.x, otherNpc.y) < 25) {
          return true;
        }
      }

      return false;
    };

    if (npc.state === "idle") {
      npc.moving = false;
      npc.frame = 0;

      if (npc.stateTimer > 100 && Math.random() < 0.015) {
        npc.dir = pickRandom(IDLE_DIRECTIONS);
        npc.stateTimer = 60;
      }

      if (npc.stateTimer > 200 + Math.random() * 150 && npc.failedPathTimer <= 0) {
        npc.state = Math.random() < 0.6 ? "walking_to_artwork" : "wandering";
        npc.stateTimer = 0;
        npc.path = [];
      }

      return;
    }

    if (npc.state === "wandering") {
      if (!npc.path || npc.path.length === 0) {
        const randomX = 3 + Math.floor(Math.random() * (MAP_WIDTH - 6));
        const randomY = 3 + Math.floor(Math.random() * (MAP_HEIGHT - 6));

        if (map[randomY]?.[randomX] !== 1) {
          const startX = Math.floor(npc.x / TILE_SIZE);
          const startY = Math.floor(npc.y / TILE_SIZE);

          npc.path =
            findPath({ x: startX, y: startY }, { x: randomX, y: randomY }, map) ??
            [];

          if (npc.path.length > 1) {
            npc.path = npc.path.slice(1);
          }

          npc.pathIndex = 0;
        }

        if (!npc.path || npc.path.length === 0) {
          npc.state = "idle";
          npc.stateTimer = 0;
          npc.failedPathTimer = 60 + Math.floor(Math.random() * 60);
          return;
        }
      }

      if (
        npc.path &&
        npc.path.length > 0 &&
        npc.pathIndex !== undefined &&
        npc.pathIndex < npc.path.length
      ) {
        const target = npc.path[npc.pathIndex];
        const targetX = target.x * TILE_SIZE + TILE_SIZE / 2;
        const targetY = target.y * TILE_SIZE + TILE_SIZE / 2;
        const deltaX = targetX - npc.x;
        const deltaY = targetY - npc.y;
        const deltaDistance = distance(targetX, targetY, npc.x, npc.y);

        if (deltaDistance < 4) {
          npc.pathIndex += 1;

          if (npc.pathIndex >= npc.path.length) {
            npc.state = "idle";
            npc.stateTimer = 0;
            npc.moving = false;
            npc.path = [];
          }
        } else {
          const moveX = (deltaX / deltaDistance) * npc.speed;
          const moveY = (deltaY / deltaDistance) * npc.speed;
          const nextX = npc.x + moveX;
          const nextY = npc.y + moveY;

          if (!checkWall(map, nextX, nextY) && !avoidOtherNPCs(nextX, nextY)) {
            npc.x = nextX;
            npc.y = nextY;
          } else {
            npc.path = [];
            npc.state = "idle";
            npc.stateTimer = 0;
            npc.failedPathTimer = 60;
          }

          npc.moving = true;
          npc.dir =
            Math.abs(moveX) > Math.abs(moveY)
              ? moveX > 0
                ? "right"
                : "left"
              : moveY > 0
                ? "down"
                : "up";
          npc.frame = (npc.frame + 0.1) % 4;
        }
      } else {
        npc.state = "idle";
        npc.stateTimer = 0;
        npc.path = [];
      }

      if (npc.stateTimer > 500) {
        npc.state = "idle";
        npc.stateTimer = 0;
        npc.moving = false;
        npc.path = [];
      }

      return;
    }

    if (npc.state === "walking_to_artwork") {
      if (!npc.path || npc.path.length === 0) {
        const artwork = pickRandom(artworksData);
        const startX = Math.floor(npc.x / TILE_SIZE);
        const startY = Math.floor(npc.y / TILE_SIZE);

        npc.currentArtwork = artwork.id;
        npc.path =
          findPath(
            { x: startX, y: startY },
            {
              x: Math.min(MAP_WIDTH - 2, Math.max(1, artwork.x)),
              y: Math.min(MAP_HEIGHT - 2, Math.max(1, artwork.y + 1)),
            },
            map,
          ) ?? [];

        if (npc.path.length > 1) {
          npc.path = npc.path.slice(1);
        }

        npc.pathIndex = 0;

        if (!npc.path || npc.path.length === 0) {
          npc.state = "idle";
          npc.stateTimer = 0;
          npc.failedPathTimer = 60 + Math.floor(Math.random() * 60);
          return;
        }
      }

      if (
        npc.path &&
        npc.path.length > 0 &&
        npc.pathIndex !== undefined &&
        npc.pathIndex < npc.path.length
      ) {
        const target = npc.path[npc.pathIndex];
        const targetX = target.x * TILE_SIZE + TILE_SIZE / 2;
        const targetY = target.y * TILE_SIZE + TILE_SIZE / 2;
        const deltaX = targetX - npc.x;
        const deltaY = targetY - npc.y;
        const deltaDistance = distance(targetX, targetY, npc.x, npc.y);

        if (deltaDistance < 4) {
          npc.pathIndex += 1;

          if (npc.pathIndex >= npc.path.length) {
            npc.state = "observing";
            npc.stateTimer = 0;
            npc.moving = false;

            const artwork = artworksData.find(
              (candidate) => candidate.id === npc.currentArtwork,
            );
            if (artwork) {
              npc.dir = artwork.y < Math.floor(npc.y / TILE_SIZE) ? "up" : "down";
            }
          }
        } else {
          const moveX = (deltaX / deltaDistance) * npc.speed;
          const moveY = (deltaY / deltaDistance) * npc.speed;
          const nextX = npc.x + moveX;
          const nextY = npc.y + moveY;

          if (!checkWall(map, nextX, nextY) && !avoidOtherNPCs(nextX, nextY)) {
            npc.x = nextX;
            npc.y = nextY;
          } else {
            npc.path = [];
            npc.state = "idle";
            npc.stateTimer = 0;
            npc.failedPathTimer = 60;
          }

          npc.moving = true;
          npc.dir =
            Math.abs(moveX) > Math.abs(moveY)
              ? moveX > 0
                ? "right"
                : "left"
              : moveY > 0
                ? "down"
                : "up";
          npc.frame = (npc.frame + 0.1) % 4;
        }
      } else {
        npc.state = "idle";
        npc.stateTimer = 0;
        npc.path = [];
      }

      if (npc.stateTimer > 600) {
        npc.state = "idle";
        npc.stateTimer = 0;
        npc.moving = false;
        npc.path = [];
      }

      return;
    }

    if (npc.state === "observing") {
      npc.moving = false;
      npc.frame = 0;

      if (npc.stateTimer === 120 && Math.random() < 0.6) {
        npc.speechText = pickRandom(NPCS_SPEECHES);
        npc.speechTimer = 240;
      }

      if (npc.stateTimer > 180 + Math.random() * 420) {
        if (npc.currentArtwork) {
          const artwork = artworksData.find(
            (candidate) => candidate.id === npc.currentArtwork,
          );

          if (artwork && Math.random() < 0.5) {
            npc.speechText = `"${artwork.title}" gerçekten muhteşem!`;
            npc.speechTimer = 240;
          }
        }

        npc.state = "idle";
        npc.stateTimer = 0;
        npc.path = [];
      }

      return;
    }

    if (npc.state === "talking") {
      npc.moving = false;
      npc.frame = 0;

      if (npc.stateTimer > 180 + Math.random() * 120) {
        npc.state = "idle";
        npc.stateTimer = 0;
      }
    }
  });
}
