"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { CASE_NUMBER, caseExhibits, getExhibit } from "../data/case";
import type { MuseumEngine } from "../engine/MuseumEngine";
import { useDetectiveProgress } from "../hooks/useDetectiveProgress";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { getProgressStats, getStationStatuses } from "../lib/progress";
import type { SubmitAnswerResult } from "../lib/progress";
import type { ExhibitId } from "../types";
import { CompletionModal } from "./CompletionModal";
import {
  BadgeIcon,
  CheckIcon,
  CompassIcon,
  FolderIcon,
  MagnifierIcon,
  NotebookIcon,
  SettingsIcon,
} from "./Icons";
import { InspectPanel } from "./InspectPanel";
import { MissionPanel } from "./MissionPanel";
import { Museum3D } from "./Museum3D";
import { NotebookPanel } from "./NotebookPanel";
import { SettingsPanel } from "./SettingsPanel";
import { TitleScreen } from "./TitleScreen";
import { TouchControls } from "./TouchControls";

type Screen = "title" | "museum";

export function DetectiveGame() {
  const {
    progress,
    hydrated,
    collectClue,
    submitAnswer,
    setQuality,
    resetProgress,
  } = useDetectiveProgress();
  const reducedMotion = usePrefersReducedMotion();

  const [screen, setScreen] = useState<Screen>("title");
  const [nearExhibitId, setNearExhibitId] = useState<ExhibitId | null>(null);
  const [inspectExhibitId, setInspectExhibitId] = useState<ExhibitId | null>(null);
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [missionOpen, setMissionOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [sceneError, setSceneError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [loadState, setLoadState] = useState({
    loaded: 0,
    total: caseExhibits.length,
  });
  const [showOnboarding, setShowOnboarding] = useState(false);

  const engineRef = useRef<MuseumEngine | null>(null);

  const statuses = getStationStatuses(progress);
  const stats = getProgressStats(progress);
  const anyModalOpen =
    inspectExhibitId !== null ||
    notebookOpen ||
    missionOpen ||
    settingsOpen ||
    reportOpen;

  const nearExhibit = nearExhibitId ? getExhibit(nearExhibitId) : null;
  const inspectExhibit = inspectExhibitId ? getExhibit(inspectExhibitId) : null;

  const handleEngineReady = useCallback((engine: MuseumEngine | null) => {
    engineRef.current = engine;
  }, []);

  useEffect(() => {
    if (screen !== "museum" || !showOnboarding) {
      return;
    }
    const timeout = window.setTimeout(() => setShowOnboarding(false), 9000);
    return () => window.clearTimeout(timeout);
  }, [screen, showOnboarding]);

  const handleStart = () => {
    setSceneReady(false);
    setSceneError(false);
    setLoadState({ loaded: 0, total: caseExhibits.length });
    setNearExhibitId(null);
    setShowOnboarding(true);
    setScreen("museum");
  };

  const handleCloseInspect = () => {
    setInspectExhibitId(null);
  };

  const handleCollectClue = () => {
    if (inspectExhibitId) {
      collectClue(inspectExhibitId);
    }
  };

  const handleSubmitAnswer = (optionId: string): SubmitAnswerResult => {
    if (!inspectExhibitId) {
      return { progress, outcome: "invalid" };
    }
    return submitAnswer(inspectExhibitId, optionId);
  };

  const handleOpenReportFromInspect = () => {
    setInspectExhibitId(null);
    setReportOpen(true);
  };

  const handleOpenReportFromSettings = () => {
    setSettingsOpen(false);
    setReportOpen(true);
  };

  const returnToTitle = () => {
    setReportOpen(false);
    setNotebookOpen(false);
    setMissionOpen(false);
    setSettingsOpen(false);
    setInspectExhibitId(null);
    setNearExhibitId(null);
    setSceneReady(false);
    setSceneError(false);
    setShowOnboarding(false);
    engineRef.current = null;
    setScreen("title");
  };

  const handleRestart = () => {
    resetProgress();
    returnToTitle();
  };

  const handleResetFromSettings = () => {
    resetProgress();
    returnToTitle();
  };

  const handleRetry = () => {
    setSceneError(false);
    setSceneReady(false);
    setLoadState({ loaded: 0, total: caseExhibits.length });
    setRetryKey((current) => current + 1);
  };

  if (screen === "title") {
    return (
      <TitleScreen
        hydrated={hydrated}
        stats={stats}
        quality={progress.quality}
        onQualityChange={setQuality}
        onStart={handleStart}
      />
    );
  }

  const progressPercent =
    loadState.total > 0 ? Math.round((loadState.loaded / loadState.total) * 100) : 0;

  return (
    <div className="detective-root detective-museum">
      <div className="detective-stage">
        {!sceneError ? (
          <Museum3D
            key={retryKey}
            quality={progress.quality}
            reducedMotion={reducedMotion}
            paused={anyModalOpen}
            statuses={statuses}
            onReady={() => setSceneReady(true)}
            onProgress={(loaded, total) => setLoadState({ loaded, total })}
            onNearChange={(stationId) => setNearExhibitId(stationId)}
            onInteract={(stationId) => setInspectExhibitId(stationId)}
            onError={() => setSceneError(true)}
            onEngineReady={handleEngineReady}
          />
        ) : (
          <div className="detective-error" role="alert">
            <div className="detective-error-card">
              <p className="detective-eyebrow">3B Galeri</p>
              <h2>Galeri başlatılamadı</h2>
              <p>
                Tarayıcın WebGL&apos;i desteklemiyor veya grafik bağlamı şu anda
                kullanılamıyor olabilir. Tekrar deneyebilir ya da klasik 2B müzeyi
                kullanabilirsin.
              </p>
              <div className="detective-error-actions">
                <button
                  type="button"
                  className="detective-primary-button detective-primary-button--compact"
                  onClick={handleRetry}
                >
                  Tekrar Dene
                </button>
                <Link href="/klasik" className="detective-secondary-button">
                  Klasik 2B Müzeye Geç
                </Link>
                <button
                  type="button"
                  className="detective-ghost-button"
                  onClick={returnToTitle}
                >
                  Başlığa Dön
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="detective-vignette" aria-hidden="true" />

        {!sceneError && !sceneReady && (
          <div className="detective-loading" role="status" aria-live="polite">
            <div className="detective-loading-card">
              <span className="detective-spinner" aria-hidden="true" />
              <p className="detective-eyebrow">{CASE_NUMBER}</p>
              <h2>Galeri hazırlanıyor</h2>
              <p>
                Eserler asılıyor… {loadState.loaded}/{loadState.total}
              </p>
              <div className="detective-progress-track">
                <span style={{ width: `${progressPercent}%` }} />
              </div>
            </div>
          </div>
        )}
      </div>

      {sceneReady && !sceneError && (
        <>
          <header className="detective-topbar">
            <div className="detective-hud-brand">
              <Image
                src="/gazilogo.png"
                alt=""
                width={40}
                height={40}
                className="detective-hud-logo"
              />
              <div>
                <p className="detective-hud-eyebrow">{CASE_NUMBER}</p>
                <h1 className="detective-hud-title">Sanat Tarihi Dedektifleri</h1>
              </div>
            </div>

            <div
              className="detective-hud-progress"
              aria-label={`İlerleme: ${stats.clueCount} kanıt, ${stats.solvedCount} çözüm`}
            >
              <span className="detective-hud-pill">
                <CheckIcon width={16} height={16} />
                {stats.solvedCount}/{stats.totalExhibits} Çözüm
              </span>
              <span className="detective-hud-pill">
                <MagnifierIcon width={16} height={16} />
                {stats.clueCount}/{stats.totalExhibits} Kanıt
              </span>
              <span className="detective-hud-dots" aria-hidden="true">
                {caseExhibits.map((exhibit) => (
                  <span
                    key={exhibit.id}
                    className={`detective-hud-dot is-${statuses[exhibit.id]}`}
                  />
                ))}
              </span>
            </div>

            <nav className="detective-hud-actions" aria-label="Oyun menüsü">
              <button
                type="button"
                className="detective-hud-button"
                onClick={() => setNotebookOpen(true)}
                aria-label={`Dedektif defterini aç (${stats.clueCount}/${stats.totalExhibits} kanıt)`}
              >
                <NotebookIcon />
                <span>Defter</span>
              </button>
              <button
                type="button"
                className="detective-hud-button"
                onClick={() => setMissionOpen(true)}
                aria-label="Vaka dosyasını aç"
              >
                <FolderIcon />
                <span>Vaka</span>
              </button>
              {stats.allSolved && (
                <button
                  type="button"
                  className="detective-hud-button detective-hud-button--report"
                  onClick={() => setReportOpen(true)}
                  aria-label="Vaka raporunu aç"
                >
                  <BadgeIcon />
                  <span>Rapor</span>
                </button>
              )}
              <button
                type="button"
                className="detective-hud-button"
                onClick={() => setSettingsOpen(true)}
                aria-label="Ayarları aç"
              >
                <SettingsIcon />
                <span>Ayarlar</span>
              </button>
            </nav>
          </header>

          {showOnboarding && !anyModalOpen && (
            <div className="detective-onboarding" role="status">
              <CompassIcon />
              <p>
                <strong>Göreve başla:</strong> Eserlerin önündeki ışıklı halkalara
                yaklaş. İncelemek için <kbd>E</kbd>&apos;ye bas veya{" "}
                <strong>İncele</strong> düğmesine dokun.
              </p>
              <button
                type="button"
                className="detective-ghost-button detective-ghost-button--small"
                onClick={() => setShowOnboarding(false)}
              >
                Anladım
              </button>
            </div>
          )}

          {nearExhibit && !anyModalOpen && (
            <div className="detective-prompt" role="status">
              <div className="detective-prompt-text">
                <span>
                  {nearExhibit.caseNumber} · {nearExhibit.title}
                </span>
                <small>
                  {statuses[nearExhibit.id] === "solved"
                    ? "Künyeyi yeniden görüntüle"
                    : statuses[nearExhibit.id] === "investigated"
                      ? "Kanıtın hazır: çıkarımını yap"
                      : "Gözlemlerini incelemek için hazırsın"}
                </small>
              </div>
              <button
                type="button"
                className="detective-prompt-button"
                onClick={() => engineRef.current?.triggerNearInteraction()}
              >
                <MagnifierIcon width={18} height={18} />
                İncele <kbd>E</kbd>
              </button>
            </div>
          )}

          <div className="detective-desktop-hint" aria-hidden="true">
            <span>
              <kbd>WASD</kbd> / oklar: yürü
            </span>
            <span>
              <kbd>Shift</kbd>: hızlan
            </span>
            <span>
              <kbd>E</kbd>: incele
            </span>
            <span>Zemine tıkla: yürü</span>
          </div>

          <TouchControls
            onMove={(x, y) => engineRef.current?.setVirtualMove(x, y)}
          />
        </>
      )}

      {inspectExhibit && inspectExhibitId && (
        <InspectPanel
          key={inspectExhibit.id}
          exhibit={inspectExhibit}
          status={statuses[inspectExhibit.id]}
          clueCollected={progress.collectedClueIds.includes(inspectExhibit.clue.id)}
          attemptCount={progress.attempts[inspectExhibit.id]?.attempts ?? 0}
          allSolved={stats.allSolved}
          onCollectClue={handleCollectClue}
          onSubmitAnswer={handleSubmitAnswer}
          onClose={handleCloseInspect}
          onOpenReport={handleOpenReportFromInspect}
        />
      )}

      {notebookOpen && (
        <NotebookPanel
          progress={progress}
          onClose={() => setNotebookOpen(false)}
        />
      )}

      {missionOpen && <MissionPanel onClose={() => setMissionOpen(false)} />}

      {settingsOpen && (
        <SettingsPanel
          quality={progress.quality}
          reducedMotion={reducedMotion}
          allSolved={stats.allSolved}
          onQualityChange={setQuality}
          onOpenReport={handleOpenReportFromSettings}
          onResetProgress={handleResetFromSettings}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {reportOpen && (
        <CompletionModal
          progress={progress}
          onClose={() => setReportOpen(false)}
          onRestart={handleRestart}
        />
      )}
    </div>
  );
}
