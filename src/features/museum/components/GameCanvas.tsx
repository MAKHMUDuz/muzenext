import type { MouseEventHandler, RefObject } from "react";

interface GameCanvasProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  onMouseDown: MouseEventHandler<HTMLCanvasElement>;
}

export function GameCanvas({ canvasRef, onMouseDown }: GameCanvasProps) {
  return (
    <canvas
      ref={canvasRef}
      onMouseDown={onMouseDown}
      className="absolute cursor-crosshair"
      style={{
        width: "100%",
        height: "100%",
        objectFit: "contain",
      }}
      width={1920}
      height={1080}
    />
  );
}
