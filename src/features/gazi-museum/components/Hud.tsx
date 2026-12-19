"use client";

import { useCallback, useState } from "react";
import type { MutableRefObject } from "react";

import type { ActivePanel, EngineHotspotDef, EpisodeStop, ProgressStats } from "../types";
import { EPISODE, EPISODE_STOPS } from "../data/episode";
import type { EpisodeProgressInfo } from "../missions/progress";
import type { PlayerPose } from "../engine/PlayerController";
import type { ZoneId } from "../data/world";
import {
  ArchiveIcon,
  BookIcon,
  CheckIcon,
  EvidenceIcon,
  MapIcon,
  MissionIcon,
  SettingsIcon,
  SoundOffIcon,
  SoundOnIcon,
} from "./Icons";
import { MiniMap } from "./MiniMap";

interface HudProps {
  episodeProgress: EpisodeProgressInfo;
  currentStop: EpisodeStop | null;
  stats: ProgressStats;
  near: EngineHotspotDef | null;
  poseRef: MutableRefObject<PlayerPose | null>;
  completedHotspotIds: Set<string>;
  fps: number | null;
  showFps: boolean;
  zone: ZoneId;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  onOpenPanel: (panel: ActivePanel) => void;
  onInteract: () => void;
}

const ZONE_LABELS: Record<ZoneId, string> = {
  exterior: "Avlu · Tarihî bina dış cephesi",
  lobby: "Lobi · Temsilî sergi alanı",
  gallery: "Sergi Salonu · Gazi koleksiyonu",
};

export function Hud({
  episodeProgress,
  currentStop,
  stats,
  near,
  poseRef,
  completedHotspotIds,
  fps,
  showFps,
  zone,
  audioEnabled,
  onToggleAudio,
  onOpenPanel,
  onInteract,
}: HudProps) {
  const [mapExpanded, setMapExpanded] = useState(false);
  const nearCompleted = near ? completedHotspotIds.has(near.id) : false;
  const nextStop = currentStop
    ? (EPISODE_STOPS.find((stop) => stop.order === currentStop.order + 1) ?? null)
    : null;
  const chapterComplete = episodeProgress.complete;

  const toggleMap = useCallback(() => setMapExpanded((current) => !current), []);

  return (
    <div className="gazi-hud">
      <section className="gazi-hud-mission" aria-label="Aktif görev">
        <div className="gazi-hud-mission-head">
          <span className="gazi-hud-mission-icon">
            <MissionIcon width={18} height={18} />
          </span>
          <div>
            <p className="gazi-eyebrow">{EPISODE.chapterLabel}</p>
            <p className="gazi-hud-objective-label">MEVCUT HEDEF</p>
            <h2>{currentStop ? currentStop.hudTitle : "Bölüm tamamlandı"}</h2>
          </div>
        </div>
        <p className="gazi-hud-mission-sub">
          {currentStop
            ? currentStop.hudDescription
            : "Dört kanıtın tümü arşiv defterinde. Sergi salonundaki 20 eseri inceleyerek koleksiyonu keşfetmeye devam edebilirsin."}
        </p>
        <p className="gazi-hud-next">
          {currentStop ? (
            nextStop ? (
              <>
                <span>SIRADAKİ HEDEF</span> {nextStop.hudTitle}
              </>
            ) : (
              <>
                <span>SIRADAKİ HEDEF</span> Bölüm sonu arşiv defteri
              </>
            )
          ) : (
            <>
              <span>SIRADAKİ HEDEF</span> Eser arşivi · {stats.inspectedArtworks}/
              {stats.totalArtworks} eser incelendi
            </>
          )}
        </p>
        <div
          className="gazi-hud-progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={episodeProgress.total}
          aria-valuenow={episodeProgress.collected}
          aria-label={`Bölüm ilerlemesi: ${episodeProgress.collected}/${episodeProgress.total} kanıt`}
        >
          <span style={{ width: `${episodeProgress.percent}%` }} />
        </div>
        <p className="gazi-hud-mission-meta">
          İlerleme: {episodeProgress.collected}/{episodeProgress.total} kanıt
        </p>
      </section>

      <div className="gazi-hud-topright">
        <div className="gazi-hud-map-wrap">
          <MiniMap
            poseRef={poseRef}
            completedHotspotIds={completedHotspotIds}
            currentStop={currentStop}
            expanded={mapExpanded}
            onToggle={toggleMap}
          />
          {mapExpanded && (
            <div className="gazi-hud-map-legend" role="note">
              <span>
                <i className="is-target" /> Hedef
              </span>
              <span>
                <i className="is-done" /> Kanıt / eser tamam
              </span>
              <span>
                <i className="is-art" /> İncelenmemiş eser
              </span>
              <button type="button" onClick={toggleMap}>
                Küçült
              </button>
            </div>
          )}
        </div>
        <div className="gazi-hud-buttons" aria-label="Hızlı menü">
          <button
            type="button"
            className="gazi-hud-icon-button"
            onClick={() => onOpenPanel({ type: "menu" })}
            aria-label="Ana menüyü aç"
            title="Menü (Esc)"
          >
            <BookIcon width={18} height={18} />
          </button>
          <button
            type="button"
            className="gazi-hud-icon-button"
            onClick={onToggleAudio}
            aria-label={audioEnabled ? "Sesi kapat" : "Sesi aç"}
            aria-pressed={audioEnabled}
            title={audioEnabled ? "Sesi kapat" : "Sesi aç"}
          >
            {audioEnabled ? <SoundOnIcon width={18} height={18} /> : <SoundOffIcon width={18} height={18} />}
          </button>
          <button
            type="button"
            className="gazi-hud-icon-button"
            onClick={() => onOpenPanel({ type: "settings" })}
            aria-label="Ayarları aç"
            title="Ayarlar"
          >
            <SettingsIcon width={18} height={18} />
          </button>
        </div>
      </div>

      <p className="gazi-hud-zone" aria-live="polite">
        <MapIcon width={14} height={14} /> {ZONE_LABELS[zone]}
      </p>

      {near && (
        <div className="gazi-hud-prompt" role="status">
          <div>
            <strong>{near.label}</strong>
            {near.hint && <small>{near.hint}</small>}
          </div>
          <button
            type="button"
            className="gazi-primary-button gazi-primary-button--compact gazi-hud-interact"
            onClick={onInteract}
          >
            {nearCompleted && <CheckIcon width={15} height={15} />}
            <kbd>E</kbd>
            <span>
              — {near.actionLabel}
              {nearCompleted ? " (yeniden aç)" : ""}
            </span>
          </button>
        </div>
      )}

      <div className="gazi-hud-bottomright">
        {chapterComplete ? (
          <button
            type="button"
            className="gazi-hud-chip-button"
            onClick={() => onOpenPanel({ type: "chapter" })}
            aria-label={`Bölüm arşiv defterini aç (${episodeProgress.collected}/${episodeProgress.total} kanıt)`}
          >
            <EvidenceIcon width={17} height={17} />
            <span>
              Kanıt <strong>{episodeProgress.collected}</strong>/{episodeProgress.total}
            </span>
          </button>
        ) : (
          <span className="gazi-hud-chip-button gazi-hud-chip-button--static">
            <EvidenceIcon width={17} height={17} />
            <span>
              Kanıt <strong>{episodeProgress.collected}</strong>/{episodeProgress.total}
            </span>
          </span>
        )}
        <button
          type="button"
          className="gazi-hud-chip-button"
          onClick={() => onOpenPanel({ type: "archive" })}
          aria-label="Eser arşivini aç"
        >
          <ArchiveIcon width={17} height={17} />
          <span>
            Eser <strong>{stats.inspectedArtworks}</strong>/{stats.totalArtworks}
          </span>
        </button>
      </div>

      <div className="gazi-hud-hints" aria-hidden="true">
        <span>
          <kbd>W A S D</kbd> yürü
        </span>
        <span>
          <kbd>Shift</kbd> koş
        </span>
        <span>
          <kbd>E</kbd> eseri / belgeyi incele
        </span>
        <span>
          <kbd>Esc</kbd> menü
        </span>
        <span>Sahneye tıkla: fare kilidi · zemine tıkla: yürü</span>
      </div>

      {showFps && fps !== null && (
        <span className="gazi-hud-fps" aria-label={`Saniyede ${Math.round(fps)} kare`}>
          {Math.round(fps)} FPS
        </span>
      )}
    </div>
  );
}
