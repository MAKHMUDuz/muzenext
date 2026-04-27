import { useEffect } from "react";
import type { RefObject } from "react";

import { resizeCanvasToViewport } from "../utils/canvas";

export function useCanvasResize(
  canvasRef: RefObject<HTMLCanvasElement | null>,
) {
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        resizeCanvasToViewport(canvasRef.current);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [canvasRef]);
}
