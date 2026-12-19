"use client";

import { useCallback, useEffect, useState } from "react";

import {
  STORAGE_KEY,
  collectClue as collectClueInState,
  createInitialProgress,
  parseProgress,
  resetProgress as resetProgressInState,
  serializeProgress,
  setQuality as setQualityInState,
  submitAnswer as submitAnswerInState,
} from "../lib/progress";
import type { ExhibitId, ProgressState, QualityLevel } from "../types";
import type { SubmitAnswerResult } from "../lib/progress";

function readStoredProgress(): ProgressState {
  try {
    return parseProgress(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return createInitialProgress();
  }
}

export function useDetectiveProgress() {
  const [progress, setProgress] = useState<ProgressState>(() =>
    createInitialProgress(0),
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Reading localStorage must happen after mount so server and client markup match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProgress(readStoredProgress());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, serializeProgress(progress));
    } catch {
      // Storage can be unavailable in private mode; progress still lives in memory.
    }
  }, [hydrated, progress]);

  const collectClue = useCallback((exhibitId: ExhibitId) => {
    setProgress((current) => collectClueInState(current, exhibitId));
  }, []);

  const submitAnswer = useCallback(
    (exhibitId: ExhibitId, optionId: string): SubmitAnswerResult => {
      const current = progress;
      const result = submitAnswerInState(current, exhibitId, optionId);
      if (result.progress !== current) {
        setProgress(result.progress);
      }
      return result;
    },
    [progress],
  );

  const setQuality = useCallback((quality: QualityLevel) => {
    setProgress((current) => setQualityInState(current, quality));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress((current) => resetProgressInState(current));
  }, []);

  return {
    progress,
    hydrated,
    collectClue,
    submitAnswer,
    setQuality,
    resetProgress,
  };
}
