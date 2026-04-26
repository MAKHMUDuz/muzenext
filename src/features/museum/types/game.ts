import type { Decoration } from "./decoration";
import type { NPC } from "./npc";
import type { Particle } from "./particle";

export type GamePhase = "charSelect" | "playing";
export type Gender = "male" | "female";

export interface RoomDefinition {
  name: string;
  mapLabel: string;
  x: number;
  y: number;
  width: number;
  height: number;
  detectMinX: number;
  detectMaxX: number;
  detectMinY: number;
  detectMaxY: number;
}

export interface AmbientLightDefinition {
  color: string;
  alpha: number;
}

export interface GameWorld {
  map: number[][];
  decorations: Decoration[];
  particles: Particle[];
  npcs: NPC[];
}
