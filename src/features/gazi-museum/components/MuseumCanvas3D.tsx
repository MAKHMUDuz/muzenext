"use client";

import { useEffect, useRef } from "react";

import type {
  DebugSnapshot,
  EngineHotspotDef,
  EpisodeStop,
  PathTraceStatus,
  QualityLevel,
} from "../types";
import type { ZoneId } from "../data/world";
import type { AudioSystem } from "../engine/AudioSystem";
import { GaziMuseumEngine } from "../engine/GaziMuseumEngine";
import type { PlayerPose } from "../engine/PlayerController";
import type { TimeOfDay } from "../engine/LightingRig";

interface MuseumCanvas3DProps {
  quality: QualityLevel;
  timeOfDay: TimeOfDay;
  reducedMotion: boolean;
  paused: boolean;
  completedHotspotIds: string[];
  sensitivity: number;
  guidanceStop: EpisodeStop | null;
  debugEnabled: boolean;
  audio: AudioSystem;
  onReady: () => void;
  onNearChange: (hotspot: EngineHotspotDef | null) => void;
  onInteract: (hotspotId: string) => void;
  onFps: (fps: number) => void;
  onPose: (pose: PlayerPose) => void;
  onZoneChange: (zone: ZoneId) => void;
  onError: (message: string) => void;
  onPathTraceStatus: (status: PathTraceStatus) => void;
  onDebugSnapshot: (snapshot: DebugSnapshot) => void;
  onEngineReady: (engine: GaziMuseumEngine | null) => void;
}

/**
 * React lifecycle wrapper around GaziMuseumEngine. The engine is created once
 * per mount; prop changes are sent as imperative updates and never recreate
 * the WebGL context. The canvas stays mounted while UI panels are open so
 * opening/closing a panel does not reload textures or lose scene state.
 */
export function MuseumCanvas3D({
  quality,
  timeOfDay,
  reducedMotion,
  paused,
  completedHotspotIds,
  sensitivity,
  guidanceStop,
  debugEnabled,
  audio,
  onReady,
  onNearChange,
  onInteract,
  onFps,
  onPose,
  onZoneChange,
  onError,
  onPathTraceStatus,
  onDebugSnapshot,
  onEngineReady,
}: MuseumCanvas3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GaziMuseumEngine | null>(null);

  const latestRef = useRef({
    paused,
    completedHotspotIds,
    handlers: {
      onReady,
      onNearChange,
      onInteract,
      onFps,
      onPose,
      onZoneChange,
      onError,
      onPathTraceStatus,
      onDebugSnapshot,
      onEngineReady,
    },
  });

  useEffect(() => {
    latestRef.current = {
      paused,
      completedHotspotIds,
      handlers: {
        onReady,
        onNearChange,
        onInteract,
        onFps,
        onPose,
        onZoneChange,
        onError,
        onPathTraceStatus,
        onDebugSnapshot,
        onEngineReady,
      },
    };
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }
    let engine: GaziMuseumEngine | null = null;
    try {
      engine = new GaziMuseumEngine({
        container,
        quality,
        timeOfDay,
        reducedMotion,
        completedHotspotIds: latestRef.current.completedHotspotIds,
        sensitivity,
        guidanceStop,
        debugEnabled,
        audio,
        handlers: {
          onReady: () => latestRef.current.handlers.onReady(),
          onNearChange: (hotspot) => latestRef.current.handlers.onNearChange(hotspot),
          onInteract: (hotspotId) => latestRef.current.handlers.onInteract(hotspotId),
          onFps: (fps) => latestRef.current.handlers.onFps(fps),
          onPose: (pose) => latestRef.current.handlers.onPose(pose),
          onZoneChange: (zone) => latestRef.current.handlers.onZoneChange(zone),
          onError: (message) => latestRef.current.handlers.onError(message),
          onPathTraceStatus: (status) =>
            latestRef.current.handlers.onPathTraceStatus(status),
          onDebugSnapshot: (snapshot) =>
            latestRef.current.handlers.onDebugSnapshot(snapshot),
        },
      });
    } catch (error) {
      console.error("3B müze başlatılamadı", error);
      latestRef.current.handlers.onError(
        error instanceof Error ? error.message : "3B sahne başlatılamadı.",
      );
      return;
    }
    engineRef.current = engine;
    if (latestRef.current.paused) {
      engine.setPaused(true);
    }
    latestRef.current.handlers.onEngineReady(engine);

    return () => {
      latestRef.current.handlers.onEngineReady(null);
      engineRef.current = null;
      engine?.dispose();
    };
    // The engine is created once per mount; later prop changes are applied below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.setQuality(quality);
  }, [quality]);

  useEffect(() => {
    engineRef.current?.setTimeOfDay(timeOfDay);
  }, [timeOfDay]);

  useEffect(() => {
    engineRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    engineRef.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    engineRef.current?.setCompleted(completedHotspotIds);
  }, [completedHotspotIds]);

  useEffect(() => {
    engineRef.current?.setSensitivity(sensitivity);
  }, [sensitivity]);

  useEffect(() => {
    engineRef.current?.setGuidanceTarget(guidanceStop);
  }, [guidanceStop]);

  useEffect(() => {
    engineRef.current?.setDebugEnabled(debugEnabled);
  }, [debugEnabled]);

  return (
    <div
      ref={containerRef}
      className="gazi-canvas-host"
      role="group"
      aria-label="3 boyutlu Gazi müzesi sahnesi. Etrafa bakmak için sahneye tıkla; hareket için WASD, etkileşim için E tuşunu kullan."
    />
  );
}
