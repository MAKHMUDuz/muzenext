import type { FacingDirection, GridPoint } from "./player";

export type NPCType = "visitor" | "guide" | "scholar" | "photographer";

export type NPCStateName =
  | "idle"
  | "wandering"
  | "walking_to_artwork"
  | "observing"
  | "talking";

export interface NPC {
  x: number;
  y: number;
  dir: FacingDirection;
  type: NPCType;
  frame: number;
  moving: boolean;
  timer: number;
  speechText?: string;
  speechTimer?: number;
  targetX?: number;
  targetY?: number;
  currentArtwork?: number;
  state: NPCStateName;
  stateTimer: number;
  speed: number;
  path?: GridPoint[];
  pathIndex?: number;
  idleSwayOffset: number;
  skinColor: string;
  hairColor: string;
  shirtColor: string;
  pantsColor: string;
  failedPathTimer: number;
}

export interface NPCAppearancePreset {
  type: NPCType;
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
}
