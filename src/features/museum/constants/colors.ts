import type { AmbientLightDefinition } from "../types/game";

export const ROOM_AMBIENTS: Record<string, AmbientLightDefinition> = {
  "RÖNESANS SALONU": { color: "255, 230, 180", alpha: 0.04 },
  "BAROK GALERİSİ": { color: "240, 200, 140", alpha: 0.05 },
  "İZLENİMCİLİK SALONU": { color: "200, 220, 255", alpha: 0.04 },
  "HEYKEL SALONU": { color: "245, 245, 250", alpha: 0.03 },
  "ANTİK ESERLER (ANA HOL)": { color: "230, 210, 170", alpha: 0.04 },
  "TARİHİ SİLAHLAR": { color: "200, 190, 170", alpha: 0.05 },
  "DÖNEM KIYAFETLERİ": { color: "220, 200, 180", alpha: 0.04 },
  "MODERN SANAT GALERİSİ": { color: "240, 240, 245", alpha: 0.03 },
  "ÇAĞDAŞ SANAT GALERİSİ": { color: "230, 235, 250", alpha: 0.03 },
  "GİRİŞ HOLÜ": { color: "250, 245, 235", alpha: 0.03 },
};

export const COLORS = {
  floorBase: "#f4f1ea",
  floorWood: "#e4d5b7",
  wall: "#f4f1ea",
  wallShadow: "#e0dacd",
  frame: "#1a1816",
  frameGold: "#d4af37",
  door: "#d4c4a8",
  bench: "#d4c4a8",
  plant: "#314a2f",
  statue: "#ffffff",
  statueShadow: "#e6e6e6",
};
