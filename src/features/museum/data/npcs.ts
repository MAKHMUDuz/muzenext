import type { GridPoint } from "../types/player";
import type { NPCAppearancePreset } from "../types/npc";

export const NPC_PRESETS: NPCAppearancePreset[] = [
  {
    type: "visitor",
    skin: "#f0c8a0",
    hair: "#4a3015",
    shirt: "#8b4530",
    pants: "#3d2817",
  },
  {
    type: "guide",
    skin: "#d4b483",
    hair: "#1a0f00",
    shirt: "#1e3a5f",
    pants: "#0f2538",
  },
  {
    type: "scholar",
    skin: "#e8c4a0",
    hair: "#2c1810",
    shirt: "#4a3a5c",
    pants: "#2a2040",
  },
  {
    type: "visitor",
    skin: "#c8a888",
    hair: "#0a0800",
    shirt: "#5c3a2a",
    pants: "#2a1a10",
  },
  {
    type: "photographer",
    skin: "#f0d0b0",
    hair: "#6a4020",
    shirt: "#3a3a3a",
    pants: "#1a1a1a",
  },
  {
    type: "scholar",
    skin: "#e0b890",
    hair: "#1a1008",
    shirt: "#2c5a4a",
    pants: "#1a3a2a",
  },
  {
    type: "visitor",
    skin: "#d8b898",
    hair: "#3a2010",
    shirt: "#6a3040",
    pants: "#3a1a20",
  },
  {
    type: "photographer",
    skin: "#e8c8a8",
    hair: "#2a1a0a",
    shirt: "#2a2a2a",
    pants: "#1a1a1a",
  },
];

export const NPC_SPAWNS: GridPoint[] = [
  { x: 9, y: 6 },
  { x: 21, y: 14 },
  { x: 22, y: 20 },
  { x: 35, y: 6 },
  { x: 8, y: 20 },
  { x: 36, y: 20 },
  { x: 7, y: 30 },
  { x: 35, y: 30 },
];
