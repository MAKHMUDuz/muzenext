export type DecorationType =
  | "bench"
  | "stanchion"
  | "plant"
  | "statue"
  | "double_door";

export interface Decoration {
  type: DecorationType;
  x: number;
  y: number;
  rotation?: number;
  style?: string;
  rope?: string | null;
}
