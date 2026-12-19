"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  STORAGE_KEY,
  awardEvidence,
  createInitialProgress,
  parseProgress,
  recordArtworkInspection,
  resetProgress as resetProgressInState,
  serializeProgress,
  updatePreferences,
} from "../missions/progress";
import type { PreferencePatch } from "../missions/progress";
import type { ProgressState } from "../types";

function readStoredProgress(): ProgressState {
  try {
    return parseProgress(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return createInitialProgress();
  }
}

export function useGaziProgress() {
  const [progress, setProgress] = useState<ProgressState>(() => createInitialProgress(0));
  const [hydrated, setHydrated] = useState(false);
  const progressRef = useRef(progress);

  useEffect(() => {
    // localStorage only exists after mount, so server and client markup match.
    const stored = readStoredProgress();
    progressRef.current = stored;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProgress(stored);
    setHydrated(true);
  }, []);

  useEffect(() => {
    progressRef.current = progress;
    if (!hydrated) {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, serializeProgress(progress));
    } catch {
      // Storage can be unavailable in private mode; progress still lives in memory.
    }
  }, [hydrated, progress]);

  const commit = useCallback((next: ProgressState) => {
    if (next !== progressRef.current) {
      progressRef.current = next;
      setProgress(next);
    }
  }, []);

  const award = useCallback(
    (evidenceIds: string[]): string[] => {
      const result = awardEvidence(progressRef.current, evidenceIds);
      commit(result.state);
      return result.newlyAwarded;
    },
    [commit],
  );

  const inspectArtwork = useCallback(
    (artworkId: string): string[] => {
      const result = recordArtworkInspection(progressRef.current, artworkId);
      commit(result.state);
      return result.newlyAwarded;
    },
    [commit],
  );

  const setPreferences = useCallback(
    (patch: PreferencePatch) => {
      commit(updatePreferences(progressRef.current, patch));
    },
    [commit],
  );

  const reset = useCallback(() => {
    commit(resetProgressInState(progressRef.current));
  }, [commit]);

  return {
    progress,
    hydrated,
    award,
    inspectArtwork,
    setPreferences,
    reset,
  };
}
