"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type {
  ActivePanel,
  ArtworkLoadStatus,
  DebugSnapshot,
  EngineHotspotDef,
  EpisodeStop,
  PathTraceStatus,
} from "../types";
import type { ZoneId } from "../data/world";
import { EPISODE_STOPS, CHAPTER_SUMMARY, getStop, getStopByHotspot } from "../data/episode";
import { getArtwork } from "../data/collection";
import { getHotspot } from "../data/hotspots";
import type { GaziMuseumEngine } from "../engine/GaziMuseumEngine";
import type { PlayerPose } from "../engine/PlayerController";
import { AudioSystem } from "../engine/AudioSystem";
import { useGaziProgress } from "../hooks/useGaziProgress";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import {
  computeEpisodeProgress,
  getCompletedHotspotIds,
  getProgressStats,
} from "../missions/progress";
import { ArchivePanel } from "./ArchivePanel";
import { ArtworkPanel } from "./ArtworkPanel";
import { ChapterNotebook } from "./ChapterNotebook";
import { ControlsPanel } from "./ControlsPanel";
import { DebugAssetsPanel } from "./DebugAssetsPanel";
import { Hud } from "./Hud";
import { LoadingScreen } from "./LoadingScreen";
import { MenuPanel } from "./MenuPanel";
import { MuseumCanvas3D } from "./MuseumCanvas3D";
import { SettingsPanel } from "./SettingsPanel";
import { StopPanel } from "./StopPanel";
import { TitleScreen } from "./TitleScreen";
import { TouchControls } from "./TouchControls";

type Screen = "title" | "prologue" | "museum";

interface Toast {
  id: number;
  eyebrow: string;
  title: string;
  text?: string;
}

interface ArtworkDiagState {
  artworkId: string;
  status: ArtworkLoadStatus | null;
  error: string | null;
}

interface DevWindow extends Window {
  __gaziDev?: {
    engine: GaziMuseumEngine;
  };
}

const TOTAL_STOPS = EPISODE_STOPS.length;

/**
 * Root of the Gazi museum experience. Owns the screen state, the unified
 * ActivePanel stack, progress persistence hook and the audio instance. The
 * Three.js engine lives inside MuseumCanvas3D and receives only imperative
 * state updates; the canvas stays mounted while panels are open.
 */
export function GaziGame() {
  const { progress, hydrated, award, inspectArtwork, setPreferences, reset } =
    useGaziProgress();
  const systemReducedMotion = usePrefersReducedMotion();
  const reducedMotion =
    progress.reducedMotion === "reduce" ||
    (progress.reducedMotion === "system" && systemReducedMotion);

  const [screen, setScreen] = useState<Screen>("title");
  const [panelStack, setPanelStack] = useState<ActivePanel[]>([]);
  const [near, setNear] = useState<EngineHotspotDef | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [sceneError, setSceneError] = useState<string | null>(null);
  const [fps, setFps] = useState<number | null>(null);
  const [zone, setZone] = useState<ZoneId>("exterior");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [pathTraceStatus, setPathTraceStatus] = useState<PathTraceStatus>({
    state: "idle",
    message: "Hazır",
  });
  const [pathTracingActive, setPathTracingActive] = useState(false);
  const [activeArtworkDiag, setActiveArtworkDiag] = useState<ArtworkDiagState | null>(
    null,
  );
  const [debugEnabled] = useState(() => {
    if (typeof window === "undefined" || process.env.NODE_ENV === "production") {
      return false;
    }
    return new URLSearchParams(window.location.search).get("debugAssets") === "1";
  });
  const [debugOpen, setDebugOpen] = useState(debugEnabled);
  const [debugSnapshot, setDebugSnapshot] = useState<DebugSnapshot | null>(null);

  const engineRef = useRef<GaziMuseumEngine | null>(null);
  const poseRef = useRef<PlayerPose | null>(null);
  const mountedRef = useRef(true);
  const toastId = useRef(0);
  const toastTimers = useRef<number[]>([]);
  const showFpsRef = useRef(progress.showFps);
  const [audioInstance] = useState(() => new AudioSystem());
  const audioRef = useRef<AudioSystem | null>(audioInstance);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      for (const timer of toastTimers.current) {
        window.clearTimeout(timer);
      }
      toastTimers.current = [];
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio?.dispose();
    };
  }, []);

  useEffect(() => {
    showFpsRef.current = progress.showFps;
  }, [progress.showFps]);

  useEffect(() => {
    audioInstance.setEnabled(progress.audioEnabled);
    audioInstance.setVolume(progress.volume);
  }, [audioInstance, progress.audioEnabled, progress.volume]);

  // --- derived progress ----------------------------------------------------

  const episodeProgress = useMemo(() => computeEpisodeProgress(progress), [progress]);
  const stats = useMemo(() => getProgressStats(progress), [progress]);
  const completedHotspotIds = useMemo(() => getCompletedHotspotIds(progress), [progress]);
  const completedSet = useMemo(() => new Set(completedHotspotIds), [completedHotspotIds]);
  const currentStop: EpisodeStop | null = episodeProgress.currentStop;

  const currentPanel = panelStack.length > 0 ? panelStack[panelStack.length - 1] : null;
  const anyPanelOpen = currentPanel !== null;
  const activeArtworkId = currentPanel?.type === "artwork" ? currentPanel.artworkId : null;

  // --- panel stack ---------------------------------------------------------

  const openPanel = useCallback((panel: ActivePanel) => {
    setPanelStack((stack) => [...stack, panel]);
    audioRef.current?.play("menu");
  }, []);

  const closeTopPanel = useCallback(() => {
    setPanelStack((stack) => stack.slice(0, -1));
    audioRef.current?.play("close");
  }, []);

  const closeAllPanels = useCallback(() => {
    setPanelStack([]);
  }, []);

  const pushToast = useCallback((toast: Omit<Toast, "id">) => {
    toastId.current += 1;
    const id = toastId.current;
    setToasts((current) => [...current.slice(-2), { ...toast, id }]);
    const timer = window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id));
      toastTimers.current = toastTimers.current.filter((entry) => entry !== timer);
    }, 5200);
    toastTimers.current.push(timer);
  }, []);

  // --- audio / lifecycle ---------------------------------------------------

  const handleEngineReady = useCallback((engine: GaziMuseumEngine | null) => {
    engineRef.current = engine;
    if (process.env.NODE_ENV !== "production" && typeof window !== "undefined") {
      const devWindow = window as DevWindow;
      if (engine) {
        devWindow.__gaziDev = { engine };
      } else if (devWindow.__gaziDev) {
        delete devWindow.__gaziDev;
      }
    }
  }, []);

  const handleStart = useCallback(async () => {
    if (!hydrated) {
      return;
    }
    setSceneReady(false);
    setSceneError(null);
    setPanelStack([]);
    setNear(null);
    setFps(null);
    setScreen("museum");
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    try {
      const ok = await audio.ensure();
      if (!mountedRef.current) {
        return;
      }
      audio.setEnabled(progress.audioEnabled);
      audio.setVolume(progress.volume);
      if (ok) {
        audio.startAmbient();
        audio.play("chapter");
      }
    } catch {
      // Audio is optional; the visual experience continues silently.
    }
  }, [hydrated, progress.audioEnabled, progress.volume]);

  // --- interaction ---------------------------------------------------------

  const handleInteract = useCallback(
    (hotspotId: string) => {
      const hotspot = getHotspot(hotspotId);
      if (!hotspot) {
        return;
      }
      const audio = audioRef.current;

      if (hotspot.kind === "stop") {
        const stop = getStopByHotspot(hotspot.id);
        if (!stop) {
          return;
        }
        const alreadyAwarded = progress.evidenceIds.includes(stop.evidenceId);
        const completesEpisode =
          !alreadyAwarded && episodeProgress.collected === TOTAL_STOPS - 1;
        const newly = award([stop.evidenceId]);
        setPanelStack((stack) => [
          ...stack,
          { type: "stop", stopId: stop.id },
          ...(completesEpisode ? [{ type: "chapter" } as ActivePanel] : []),
        ]);
        audio?.play("open");
        if (newly.length > 0) {
          if (completesEpisode) {
            audio?.play("chapter");
            pushToast({
              eyebrow: "Bölüm tamamlandı",
              title: CHAPTER_SUMMARY.title,
              text: CHAPTER_SUMMARY.reward,
            });
          } else {
            audio?.play("evidence");
            pushToast({
              eyebrow: "Yeni kanıt",
              title: stop.evidenceLabel,
              text: stop.title,
            });
          }
        }
        return;
      }

      if (hotspot.kind === "artwork" && hotspot.evidence.artworkId) {
        const artworkId = hotspot.evidence.artworkId;
        const artwork = getArtwork(artworkId);
        const engine = engineRef.current;
        setActiveArtworkDiag({
          artworkId,
          status: engine?.getArtworkStatus(artworkId) ?? null,
          error: engine?.getArtworkError(artworkId) ?? null,
        });
        setPanelStack((stack) => [...stack, { type: "artwork", artworkId }]);
        audio?.play("open");
        const newly = inspectArtwork(artworkId);
        if (newly.length > 0) {
          audio?.play("evidence");
          pushToast({
            eyebrow: "Eser arşive eklendi",
            title: artwork?.title ?? "Eser incelendi",
            text: "Künye ve gözlem notu kanıt defterine işlendi.",
          });
        }
        return;
      }

      // Reserved for legacy non-episode hotspots; still awards sourced ids.
      const newly = award(hotspot.evidence.infoEvidenceIds ?? []);
      if (newly.length > 0) {
        audio?.play("evidence");
        pushToast({
          eyebrow: "Kanıt",
          title: hotspot.label,
          text: "Kanıt defterine eklendi.",
        });
      }
    },
    [award, episodeProgress.collected, inspectArtwork, progress.evidenceIds, pushToast],
  );

  const handleNearChange = useCallback((hotspot: EngineHotspotDef | null) => {
    setNear(hotspot);
  }, []);

  const handleFps = useCallback((value: number) => {
    if (showFpsRef.current) {
      setFps(Math.round(value));
    }
  }, []);

  const handlePose = useCallback((pose: PlayerPose) => {
    poseRef.current = pose;
  }, []);

  const handleZoneChange = useCallback((nextZone: ZoneId) => {
    setZone(nextZone);
  }, []);

  const handleError = useCallback((message: string) => {
    setSceneError(message);
  }, []);

  const handlePathTraceStatus = useCallback((status: PathTraceStatus) => {
    setPathTraceStatus(status);
    setPathTracingActive(status.state === "rendering" || status.state === "preparing");
  }, []);

  const handleDebugSnapshot = useCallback((snapshot: DebugSnapshot) => {
    setDebugSnapshot(snapshot);
  }, []);

  // Poll the live texture diagnostic while an artwork panel is open so the
  // panel reflects pending → loaded/failed transitions without fake state.
  useEffect(() => {
    if (!activeArtworkId) {
      return;
    }
    const interval = window.setInterval(() => {
      const engine = engineRef.current;
      if (!engine) {
        return;
      }
      const status = engine.getArtworkStatus(activeArtworkId);
      const error = engine.getArtworkError(activeArtworkId);
      setActiveArtworkDiag((previous) => {
        if (
          previous &&
          previous.artworkId === activeArtworkId &&
          previous.status === status &&
          previous.error === error
        ) {
          return previous;
        }
        return { artworkId: activeArtworkId, status, error };
      });
    }, 450);
    return () => window.clearInterval(interval);
  }, [activeArtworkId]);

  const handleRetryArtwork = useCallback(() => {
    if (!activeArtworkId) {
      return;
    }
    const engine = engineRef.current;
    engine?.retryArtwork(activeArtworkId);
    setActiveArtworkDiag({
      artworkId: activeArtworkId,
      status: engine?.getArtworkStatus(activeArtworkId) ?? null,
      error: engine?.getArtworkError(activeArtworkId) ?? null,
    });
  }, [activeArtworkId]);

  // --- single Esc handler --------------------------------------------------
  // Priority: close only the topmost panel; otherwise, inside the museum,
  // open the menu. The browser releases pointer lock on Esc before the menu
  // may open, so a lock release and the menu never share a keypress.

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) {
        return;
      }
      if (panelStack.length > 0) {
        event.preventDefault();
        closeTopPanel();
        return;
      }
      if (screen !== "museum") {
        return;
      }
      const engine = engineRef.current;
      if (engine?.isPointerLocked()) {
        return;
      }
      const unlockedAt = engine?.getLastPointerUnlockAt() ?? -Infinity;
      if (performance.now() - unlockedAt < 400) {
        return;
      }
      event.preventDefault();
      openPanel({ type: "menu" });
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeTopPanel, openPanel, panelStack.length, screen]);

  // --- settings / navigation handlers -------------------------------------

  const handleToggleAudio = useCallback(() => {
    const enabled = !progress.audioEnabled;
    setPreferences({ audioEnabled: enabled });
    audioRef.current?.setEnabled(enabled);
    if (enabled) {
      audioRef.current?.play("menu");
    }
  }, [progress.audioEnabled, setPreferences]);

  const handleVolumeChange = useCallback(
    (volume: number) => {
      setPreferences({ volume });
      audioRef.current?.setVolume(volume);
    },
    [setPreferences],
  );

  const handleReturnToTitle = useCallback(() => {
    closeAllPanels();
    setNear(null);
    setFps(null);
    setSceneError(null);
    setSceneReady(false);
    setPathTracingActive(false);
    setPathTraceStatus({ state: "idle", message: "Hazır" });
    audioRef.current?.play("close");
    setScreen("title");
  }, [closeAllPanels]);

  const handleOpenArtworkFromArchive = useCallback((artworkId: string) => {
    const engine = engineRef.current;
    setActiveArtworkDiag({
      artworkId,
      status: engine?.getArtworkStatus(artworkId) ?? null,
      error: engine?.getArtworkError(artworkId) ?? null,
    });
    setPanelStack((stack) => [...stack, { type: "artwork", artworkId }]);
    audioRef.current?.play("open");
  }, []);

  const handleResetProgress = useCallback(() => {
    reset();
    closeAllPanels();
    setToasts([]);
  }, [closeAllPanels, reset]);

  // --- render helpers ------------------------------------------------------

  const renderCurrentPanel = () => {
    if (!currentPanel) {
      return null;
    }
    switch (currentPanel.type) {
      case "stop": {
        const stop = getStop(currentPanel.stopId);
        if (!stop) {
          return null;
        }
        return (
          <StopPanel stop={stop} reducedMotion={reducedMotion} onClose={closeTopPanel} />
        );
      }
      case "artwork": {
        const diag =
          activeArtworkDiag && activeArtworkDiag.artworkId === currentPanel.artworkId
            ? activeArtworkDiag
            : null;
        return (
          <ArtworkPanel
            artworkId={currentPanel.artworkId}
            inspected={progress.inspectedArtworkIds.includes(currentPanel.artworkId)}
            textureStatus={diag?.status ?? null}
            textureError={diag?.error ?? null}
            onRetryTexture={handleRetryArtwork}
            onClose={closeTopPanel}
          />
        );
      }
      case "archive":
        return (
          <ArchivePanel
            inspectedArtworkIds={progress.inspectedArtworkIds}
            onOpenArtwork={handleOpenArtworkFromArchive}
            onClose={closeTopPanel}
          />
        );
      case "settings":
        return (
          <SettingsPanel
            quality={progress.quality}
            timeOfDay={progress.timeOfDay}
            audioEnabled={progress.audioEnabled}
            volume={progress.volume}
            showFps={progress.showFps}
            reducedMotion={progress.reducedMotion}
            sensitivity={progress.sensitivity}
            pathTraceStatus={pathTraceStatus}
            pathTracingActive={pathTracingActive}
            onQualityChange={(quality) => setPreferences({ quality })}
            onTimeOfDayChange={(timeOfDay) => setPreferences({ timeOfDay })}
            onToggleAudio={handleToggleAudio}
            onVolumeChange={handleVolumeChange}
            onToggleFps={() => setPreferences({ showFps: !progress.showFps })}
            onReducedMotionChange={(value) => setPreferences({ reducedMotion: value })}
            onSensitivityChange={(sensitivity) => setPreferences({ sensitivity })}
            onStartPathTracing={() => {
              void engineRef.current?.startPathTracing();
            }}
            onStopPathTracing={() => engineRef.current?.stopPathTracing()}
            onResetProgress={handleResetProgress}
            onClose={closeTopPanel}
          />
        );
      case "controls":
        return <ControlsPanel onClose={closeTopPanel} />;
      case "menu":
        return (
          <MenuPanel
            stats={stats}
            onOpenPanel={openPanel}
            onReturnToTitle={handleReturnToTitle}
            onClose={closeTopPanel}
          />
        );
      case "chapter":
        return (
          <ChapterNotebook
            reducedMotion={reducedMotion}
            onClose={closeTopPanel}
            onOpenArchive={() => openPanel({ type: "archive" })}
          />
        );
      default:
        return null;
    }
  };

  const toastsView = (
    <div className="gazi-toasts" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div key={toast.id} className="gazi-toast">
          <p className="gazi-eyebrow">{toast.eyebrow}</p>
          <strong>{toast.title}</strong>
          {toast.text && <span>{toast.text}</span>}
        </div>
      ))}
    </div>
  );

  const hydratingView = !hydrated && (
    <div className="gazi-hydrating" role="status" aria-live="polite">
      <span className="gazi-spinner" aria-hidden="true" />
      <span className="gazi-hydrating-label">Arşiv defteri okunuyor…</span>
    </div>
  );

  if (screen === "title") {
    return (
      <div
        className={`gazi-root gazi-root--title ${reducedMotion ? "is-reduced-motion" : ""}`}
      >
        <TitleScreen
          hydrated={hydrated}
          stats={stats}
          quality={progress.quality}
          reducedMotion={reducedMotion}
          onQualityChange={(quality) => setPreferences({ quality })}
          onStart={() => setScreen("prologue")}
          onOpenPanel={openPanel}
        />
        {renderCurrentPanel()}
        {toastsView}
        {hydratingView}
      </div>
    );
  }

  if (screen === "prologue") {
    return (
      <div className={`gazi-root gazi-prologue ${reducedMotion ? "is-reduced-motion" : ""}`}>
        <div className="gazi-prologue-image" aria-hidden="true" />
        <p className="gazi-eyebrow">YÜZ YILLIK ARŞİV DEFTERİ · DİJİTAL ANLATICI</p>
        <div className="gazi-prologue-document" aria-hidden="true"><span>GAZİ ÜNİVERSİTESİ</span><strong>1926</strong><i /></div>
        <div className="gazi-prologue-copy" aria-live="polite">
          <p>Bir kurum, yalnızca kurulduğu günle anlatılmaz.</p>
          <p>Onu yaşatan öğretmenler, açılan bölümler, değişen isimler ve her kuşakta yeniden kurulan eğitim anlayışıdır.</p>
          <p>Bu yolculuğun ilk izi, 1926 yılında Konya&apos;da açılan Orta Muallim Mektebi&apos;ne uzanır.</p>
          <p>Şimdi Gazi&apos;nin köklerinden bugünkü Eğitim Fakültesi&apos;ne uzanan yolu keşfedeceksin.</p>
        </div>
        <button className="gazi-prologue-skip" type="button" onClick={() => void handleStart()}>ATLA <span>→</span></button>
        <button className="gazi-prologue-continue" type="button" onClick={() => void handleStart()}>KEŞFE BAŞLA</button>
      </div>
    );
  }

  return (
    <div className={`gazi-root gazi-root--museum ${reducedMotion ? "is-reduced-motion" : ""}`}>
      <div className="gazi-stage">
        {!sceneError ? (
          <MuseumCanvas3D
            quality={progress.quality}
            timeOfDay={progress.timeOfDay}
            reducedMotion={reducedMotion}
            paused={anyPanelOpen || screen !== "museum"}
            completedHotspotIds={completedHotspotIds}
            sensitivity={progress.sensitivity}
            guidanceStop={currentStop}
            debugEnabled={debugEnabled}
            audio={audioInstance}
            onReady={() => setSceneReady(true)}
            onNearChange={handleNearChange}
            onInteract={handleInteract}
            onFps={handleFps}
            onPose={handlePose}
            onZoneChange={handleZoneChange}
            onError={handleError}
            onPathTraceStatus={handlePathTraceStatus}
            onDebugSnapshot={handleDebugSnapshot}
            onEngineReady={handleEngineReady}
          />
        ) : (
          <div className="gazi-error" role="alert">
            <div className="gazi-error-card">
              <p className="gazi-eyebrow">3B Sahne</p>
              <h2>Müze başlatılamadı</h2>
              <p>
                {sceneError} Tarayıcın WebGL&apos;i desteklemiyor olabilir. Ana ekrana dönebilir
                veya klasik müzeyi kullanabilirsin.
              </p>
              <div className="gazi-game-actions">
                <button type="button" className="gazi-primary-button" onClick={handleReturnToTitle}>
                  Ana Ekrana Dön
                </button>
                <a href="/klasik" className="gazi-secondary-button">
                  Klasik Müzeye Geç
                </a>
              </div>
            </div>
          </div>
        )}

        <div className="gazi-vignette" aria-hidden="true" />

        {!sceneReady && !sceneError && <LoadingScreen />}

        {sceneReady && !sceneError && !anyPanelOpen && (
          <Hud
            episodeProgress={episodeProgress}
            currentStop={currentStop}
            stats={stats}
            near={near}
            poseRef={poseRef}
            completedHotspotIds={completedSet}
            fps={fps}
            showFps={progress.showFps}
            zone={zone}
            audioEnabled={progress.audioEnabled}
            onToggleAudio={handleToggleAudio}
            onOpenPanel={openPanel}
            onInteract={() => {
              if (near) {
                handleInteract(near.id);
              }
            }}
          />
        )}

        {sceneReady && !sceneError && !anyPanelOpen && (
          <TouchControls
            onMove={(x, y) => engineRef.current?.setVirtualMove(x, y)}
            onInteract={() => {
              if (near) {
                handleInteract(near.id);
              }
            }}
            interactLabel={near?.actionLabel ?? "İncele"}
            interactEnabled={near !== null}
          />
        )}
      </div>

      {renderCurrentPanel()}

      {debugEnabled && debugOpen && (
        <DebugAssetsPanel snapshot={debugSnapshot} onClose={() => setDebugOpen(false)} />
      )}

      {toastsView}
      {hydratingView}
    </div>
  );
}
