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
    const key = event.key.toLowerCase();

    if (event.key === "Escape") {
      if (uiStateRef.current.artworkPanelOpen) {
        onCloseArtworkPanel();
      } else if (uiStateRef.current.isEncyclopediaOpen) {
        onCloseEncyclopedia();
      } else if (uiStateRef.current.isMapExpanded) {
        onCloseExpandedMap();
      }
      return;
    }

    const target = event.target;
    const isEditableTarget =
      target instanceof HTMLElement &&
      (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
    if (isEditableTarget) {
      return;
    }

    if (event.repeat && ["m", "f3", "f11"].includes(key)) {
      return;
    }

    keysRef.current[key] = true;
    initAudio();

    if (key === "m") {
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

    const clearPressedKeys = () => {
      keysRef.current = {};
    };
    const onVisibilityChange = () => {
      if (document.hidden) {
        clearPressedKeys();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearPressedKeys);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearPressedKeys);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      clearPressedKeys();
    };
  }, [keysRef]);
}
