import type { RefObject } from "react";

import {
  MINIMAP_CANVAS_HEIGHT,
  MINIMAP_CANVAS_WIDTH,
} from "../constants/ui";

interface MiniMapProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  onToggle: () => void;
}

export function MiniMap({ canvasRef, onToggle }: MiniMapProps) {
  return (
    <button
      type="button"
      id="minimap-container"
      className="pointer-events-auto w-52 cursor-pointer overflow-hidden rounded-xl border border-white/15 bg-[#141210]/95 text-left"
      onClick={onToggle}
      aria-label="Müze haritasını büyüt"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
        <span className="serif-font text-[9px] uppercase tracking-[2px] text-[#b4a58c]">
          Harita
        </span>
        <span className="mono-font rounded bg-white/5 px-2 py-0.5 text-[8px] text-white/30">
          M
        </span>
      </div>
      <canvas
        ref={canvasRef}
        className="w-full"
        style={{ height: "130px" }}
        width={MINIMAP_CANVAS_WIDTH}
        height={MINIMAP_CANVAS_HEIGHT}
        role="img"
        aria-label="Müzedeki konumunuzu gösteren mini harita"
      />
    </button>
  );
}
