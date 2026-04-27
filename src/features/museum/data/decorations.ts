import type { Decoration } from "../types/decoration";

export const BENCH_DECORATIONS: Decoration[] = [
  { type: "bench", x: 8, y: 7 },
  { type: "bench", x: 22, y: 7 },
  { type: "bench", x: 36, y: 7 },
  { type: "bench", x: 8, y: 21 },
  { type: "bench", x: 22, y: 21 },
  { type: "bench", x: 36, y: 21 },
];

export const PLANT_DECORATIONS: Decoration[] = [
  { type: "plant", x: 19, y: 17 },
  { type: "plant", x: 24, y: 17 },
];

export const STATUE_DECORATIONS: Decoration[] = [
  { type: "statue", x: 7, y: 4, style: "david" },
  { type: "statue", x: 35, y: 18, style: "thinker" },
  { type: "statue", x: 21, y: 24, style: "bust" },
];

export function buildRopeBarrierDecorations(): Decoration[] {
  const decorations: Decoration[] = [];

  for (let x = 2; x < 42; x++) {
    if (x >= 20 && x <= 23) {
      continue;
    }

    decorations.push(
      { type: "stanchion", x, y: 13, rope: "right" },
      { type: "stanchion", x, y: 15, rope: "right" },
    );
  }

  return decorations;
}

export function buildStaticDecorations(): Decoration[] {
  return [
    ...BENCH_DECORATIONS,
    ...PLANT_DECORATIONS,
    ...STATUE_DECORATIONS,
    ...buildRopeBarrierDecorations(),
  ];
}
