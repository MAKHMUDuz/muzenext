"use client";

import { useEffect, useRef } from "react";

import { MuseumEngine } from "../engine/MuseumEngine";
import type { ExhibitId, QualityLevel, StationStatus } from "../types";

interface Museum3DProps {
  quality: QualityLevel;
  reducedMotion: boolean;
  paused: boolean;
  statuses: Record<ExhibitId, StationStatus>;
  onReady: () => void;
  onProgress: (loaded: number, total: number) => void;
  onNearChange: (stationId: ExhibitId | null) => void;
  onInteract: (stationId: ExhibitId) => void;
  onError: () => void;
  onEngineReady: (engine: MuseumEngine | null) => void;
}

export function Museum3D({
  quality,
  reducedMotion,
  paused,
  statuses,
  onReady,
  onProgress,
  onNearChange,
  onInteract,
  onError,
  onEngineReady,
}: Museum3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<MuseumEngine | null>(null);

  const latestRef = useRef({
    paused,
    statuses,
    handlers: { onReady, onProgress, onNearChange, onInteract, onError, onEngineReady },
  });

  useEffect(() => {
    latestRef.current = {
      paused,
      statuses,
      handlers: { onReady, onProgress, onNearChange, onInteract, onError, onEngineReady },
    };
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const handlers = latestRef.current.handlers;
    let engine: MuseumEngine | null = null;
    try {
      engine = new MuseumEngine({
        container,
        quality,
        reducedMotion,
        initialStatuses: latestRef.current.statuses,
        handlers: {
          onReady: () => latestRef.current.handlers.onReady(),
          onProgress: (loaded, total) =>
            latestRef.current.handlers.onProgress(loaded, total),
          onNearChange: (stationId) =>
            latestRef.current.handlers.onNearChange(stationId),
          onInteract: (stationId) => latestRef.current.handlers.onInteract(stationId),
        },
      });
    } catch (error) {
      console.error("Failed to initialise the 3D museum", error);
      latestRef.current.handlers.onError();
      return;
    }

    engineRef.current = engine;
    if (latestRef.current.paused) {
      engine.setPaused(true);
    }
    handlers.onEngineReady(engine);

    return () => {
      engineRef.current = null;
      latestRef.current.handlers.onEngineReady(null);
      engine?.dispose();
    };
  }, [quality, reducedMotion]);

  useEffect(() => {
    engineRef.current?.setStationStatuses(statuses);
  }, [statuses]);

  useEffect(() => {
    engineRef.current?.setPaused(paused);
  }, [paused]);

  return (
    <div
      ref={containerRef}
      className="detective-canvas-host"
      role="group"
      aria-label="3 boyutlu müze galerisi. Hareket etmek için WASD, ok tuşları veya ekrandaki yön tuşlarını kullanın."
    />
  );
}
