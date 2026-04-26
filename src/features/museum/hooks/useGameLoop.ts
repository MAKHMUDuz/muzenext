import { useEffect, useEffectEvent } from "react";

import { startGameLoop } from "../engine/gameLoop";

export function useGameLoop(
  enabled: boolean,
  onStart: () => void,
  onFrame: () => void,
) {
  const handleStart = useEffectEvent(onStart);
  const handleFrame = useEffectEvent(onFrame);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    handleStart();
    return startGameLoop(() => {
      handleFrame();
    });
  }, [enabled]);
}
