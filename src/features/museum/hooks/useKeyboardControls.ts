import { useEffect, useEffectEvent } from "react";
import type { Dispatch, MutableRefObject, SetStateAction } from "react";

interface UseKeyboardControlsArgs {
  keysRef: MutableRefObject<Record<string, boolean>>;
  initAudio: () => void;
  uiStateRef: MutableRefObject<{
    artworkPanelOpen: boolean;
    isEncyclopediaOpen: boolean;
    isMapExpanded: boolean;
  }>;
  setIsMapExpanded: Dispatch<SetStateAction<boolean>>;
  setShowFps: Dispatch<SetStateAction<boolean>>;
  onCloseArtworkPanel: () => void;
  onCloseEncyclopedia: () => void;
  onCloseExpandedMap: () => void;
}

export function useKeyboardControls({
  keysRef,
  initAudio,
  uiStateRef,
  setIsMapExpanded,
  setShowFps,
  onCloseArtworkPanel,
  onCloseEncyclopedia,
  onCloseExpandedMap,
}: UseKeyboardControlsArgs) {
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    keysRef.current[event.key.toLowerCase()] = true;
    initAudio();

    if (event.key.toLowerCase() === "m") {
      setIsMapExpanded((current) => !current);
    }

    if (event.key === "F3") {
      event.preventDefault();
      setShowFps((current) => !current);
    }

    if (event.key === "F11") {
      event.preventDefault();
      if (document.fullscreenElement) {
        void document.exitFullscreen();
      } else {
        void document.documentElement.requestFullscreen();
      }
    }

    if (event.key === "Escape") {
      if (uiStateRef.current.artworkPanelOpen) {
        onCloseArtworkPanel();
      } else if (uiStateRef.current.isEncyclopediaOpen) {
        onCloseEncyclopedia();
      } else if (uiStateRef.current.isMapExpanded) {
        onCloseExpandedMap();
      }
    }
  });

  const handleKeyUp = useEffectEvent((event: KeyboardEvent) => {
    keysRef.current[event.key.toLowerCase()] = false;
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      handleKeyDown(event);
    };

    const onKeyUp = (event: KeyboardEvent) => {
      handleKeyUp(event);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);
}
