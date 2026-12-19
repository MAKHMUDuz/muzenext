"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

import type { ActivePanel, ProgressStats, QualityLevel } from "../types";
import { INTRO_COPY } from "../data/episode";
import { QUALITY_PROFILES } from "../engine/QualityProfiles";
import { ArchiveIcon, CompassIcon, ControlsIcon, PlayIcon, SettingsIcon } from "./Icons";

interface TitleScreenProps {
  hydrated: boolean;
  stats: ProgressStats;
  quality: QualityLevel;
  reducedMotion: boolean;
  onQualityChange: (quality: QualityLevel) => void;
  onStart: () => void;
  onOpenPanel: (panel: ActivePanel) => void;
}

/**
 * Full-screen opening card. Copy comes verbatim from data/episode.ts
 * (INTRO_COPY). The GSAP entrance only animates on the client after mount and
 * is skipped entirely when the visitor prefers reduced motion.
 */
export function TitleScreen({
  hydrated,
  stats,
  quality,
  reducedMotion,
  onQualityChange,
  onStart,
  onOpenPanel,
}: TitleScreenProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const profile = QUALITY_PROFILES[quality];
  const completed = hydrated && stats.evidenceCount >= stats.totalEvidence && stats.totalEvidence > 0;

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) {
      return;
    }
    const ctx = gsap.context(() => {
      gsap.set(".gazi-intro-anim", { opacity: 0, y: 18 });
      const timeline = gsap.timeline({
        defaults: { ease: "power2.out", duration: 0.6 },
        delay: 0.05,
      });
      timeline
        .to(".gazi-intro-overline", { opacity: 1, y: 0, duration: 0.45 })
        .to(".gazi-intro-title", { opacity: 1, y: 0, duration: 0.75 }, "-=0.2")
        .to(".gazi-intro-subtitle", { opacity: 1, y: 0, duration: 0.55 }, "-=0.42")
        .to(".gazi-intro-copy", { opacity: 1, y: 0, duration: 0.55, stagger: 0.08 }, "-=0.3")
        .to(".gazi-intro-secondary", { opacity: 1, y: 0, duration: 0.45 }, "-=0.25");
    }, root);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div
      ref={rootRef}
      className={`gazi-intro ${reducedMotion ? "is-reduced-motion" : ""}`}
    >
      <div className="gazi-intro-photo" aria-hidden="true" />
      <div className="gazi-intro-grain" aria-hidden="true" />
      <div className="gazi-intro-glow" aria-hidden="true" />
      <div className="gazi-intro-shell">
        <header className="gazi-intro-head">
          <p className="gazi-eyebrow gazi-intro-anim gazi-intro-overline">GAZİ ÜNİVERSİTESİ — 100 YILLIK MİRAS</p>
        </header>

        <h1 className="gazi-intro-title gazi-intro-anim">{INTRO_COPY.title}</h1>
        <p className="gazi-intro-subtitle gazi-intro-anim">Bir okulun hikâyesi. Bir üniversitenin mirası.</p>
        <p className="gazi-intro-date" aria-hidden="true">1926 <span /> 2026</p>

        <div className="gazi-intro-copy-block">
          <p className="gazi-intro-copy gazi-intro-copy--lead">1926&apos;dan 2026&apos;ya uzanan eğitim yolculuğunu keşfet.</p>
        </div>

        <div className="gazi-intro-actions gazi-intro-anim gazi-intro-cta">
          <button
            type="button"
            className="gazi-intro-start"
            onClick={onStart}
            disabled={!hydrated}
          >
            <PlayIcon width={18} height={18} />
            <span>KEŞFE BAŞLA</span>
          </button>
          <p className="gazi-intro-status" aria-live="polite">
            {!hydrated
              ? "Arşiv defteri hazırlanıyor…"
              : completed
                ? `${stats.totalEvidence}/${stats.totalEvidence} kanıt tamamlandı · Bölüm arşivde`
                : stats.evidenceCount > 0
                  ? `Kayıtlı ilerleme: ${stats.evidenceCount}/${stats.totalEvidence} kanıt`
                  : "Bölüm 1 · Dört tarihî durak · Yaklaşık 5–8 dakika"}
          </p>
        </div>

        <div className="gazi-intro-secondary gazi-intro-anim">
          <div className="gazi-intro-quality">
            <span className="gazi-intro-label">Grafik kalitesi</span>
            <div className="gazi-segmented" role="group" aria-label="Grafik kalitesi seçimi">
              {(Object.keys(QUALITY_PROFILES) as QualityLevel[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  className={`gazi-segment ${quality === level ? "is-active" : ""}`}
                  onClick={() => onQualityChange(level)}
                  aria-pressed={quality === level}
                >
                  {QUALITY_PROFILES[level].label}
                </button>
              ))}
            </div>
            <p className="gazi-intro-quality-note">{profile.description}</p>
          </div>

          <div className="gazi-intro-links" role="group" aria-label="Keşif öncesi bilgiler">
            <button
              type="button"
              className="gazi-intro-link"
              onClick={() => onOpenPanel({ type: "archive" })}
            >
              <ArchiveIcon width={16} height={16} /> Eser Arşivi
            </button>
            <button
              type="button"
              className="gazi-intro-link"
              onClick={() => onOpenPanel({ type: "controls" })}
            >
              <ControlsIcon width={16} height={16} /> Kontroller
            </button>
            <button
              type="button"
              className="gazi-intro-link"
              onClick={() => onOpenPanel({ type: "settings" })}
            >
              <SettingsIcon width={16} height={16} /> Ayarlar
            </button>
          </div>
        </div>
      </div>

      <footer className="gazi-intro-footer">
        <p>
          Tarihî bilgiler Gazi Üniversitesi&apos;nin resmî Tarihçe, Binamızın Tarihi,
          Müze Hakkında, Eğitim Bilimleri Tarihçesi ve Resim-İş Eğitimi sayfalarına dayanır.
        </p>
        <p className="gazi-intro-footer-note">
          <CompassIcon width={14} height={14} /> 3B bina ve sergi alanı temsilî dijital
          rekonstrüksiyondur. Eser görselleri resmî müze sayfalarından alınmıştır; yayın
          öncesi telif izni gerekir.
        </p>
      </footer>
    </div>
  );
}
