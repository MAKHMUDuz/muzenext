import type { RefObject } from "react";

import {
  EXPANDED_MAP_CANVAS_HEIGHT,
  EXPANDED_MAP_CANVAS_WIDTH,
} from "../constants/ui";

interface ExpandedMapModalProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  onClose: () => void;
}

export function ExpandedMapModal({
  canvasRef,
  onClose,
}: ExpandedMapModalProps) {
  return (
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/85 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="expanded-map-title"
    >
      <div
        className="w-[80vw] max-w-[900px] overflow-hidden rounded-2xl border border-white/15 bg-[#141210]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <span
            id="expanded-map-title"
            className="museum-font text-xs uppercase tracking-[3px] text-[#b4a58c]"
          >
            Müze Haritası
          </span>
          <div className="flex items-center gap-4">
            <span className="serif-font text-[9px] text-white/30">
              ESC veya M ile kapat
            </span>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer text-2xl text-white/40 transition-colors hover:text-[#c9a962]"
              aria-label="Müze haritasını kapat"
            >
              ×
            </button>
          </div>
        </div>
        <div className="p-6">
          <canvas
            ref={canvasRef}
            className="w-full rounded-lg"
            width={EXPANDED_MAP_CANVAS_WIDTH}
            height={EXPANDED_MAP_CANVAS_HEIGHT}
            role="img"
            aria-label="Müzedeki eserlerin ve konumunuzun haritası"
          />
        </div>
      </div>
    </div>
  );
}
