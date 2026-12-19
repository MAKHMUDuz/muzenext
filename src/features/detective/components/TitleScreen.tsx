"use client";

import Image from "next/image";
import Link from "next/link";

import { CASE_NUMBER, CASE_TITLE, caseExhibits } from "../data/case";
import type { ProgressStats, QualityLevel } from "../types";
import { ArrowRightIcon, CompassIcon, NotebookIcon } from "./Icons";

interface TitleScreenProps {
  hydrated: boolean;
  stats: ProgressStats;
  quality: QualityLevel;
  onQualityChange: (quality: QualityLevel) => void;
  onStart: () => void;
}

const QUALITY_OPTIONS: { value: QualityLevel; label: string; hint: string }[] = [
  { value: "low", label: "Düşük", hint: "Eski cihazlar için" },
  { value: "balanced", label: "Dengeli", hint: "Önerilen" },
  { value: "high", label: "Yüksek", hint: "Gölgeler açık" },
];

const START_FEATURES = [
  {
    icon: <CompassIcon />,
    title: "3B galeride keşfet",
    text: "Üç eserin bulunduğu müzeyi yürüyerek ya da tıklayarak dolaş.",
  },
  {
    icon: <NotebookIcon />,
    title: "Kanıtları defterine işle",
    text: "Her eserde gözlem notlarını oku, ipucunu kaydet ve çıkarımını yap.",
  },
  {
    icon: <ArrowRightIcon />,
    title: "Rozetleri topla",
    text: "Doğru çıkarımlarla üç rozeti kazan, vaka raporunu aç.",
  },
];

function getStartLabel(stats: ProgressStats): string {
  if (stats.allSolved) {
    return "Galeriye Dön";
  }
  if (stats.solvedCount > 0 || stats.clueCount > 0) {
    return "Kaldığın Yerden Devam Et";
  }
  return "Vakayı Aç";
}

export function TitleScreen({
  hydrated,
  stats,
  quality,
  onQualityChange,
  onStart,
}: TitleScreenProps) {
  const hasProgress = hydrated && (stats.solvedCount > 0 || stats.clueCount > 0);

  return (
    <div className="detective-root detective-title-screen">
      <div className="detective-title-glow detective-title-glow--one" aria-hidden="true" />
      <div className="detective-title-glow detective-title-glow--two" aria-hidden="true" />

      <header className="detective-title-header">
        <div className="detective-brand">
          <Image
            src="/gazilogo.png"
            alt="Gazi Üniversitesi logosu"
            width={52}
            height={52}
            className="detective-brand-logo"
          />
          <div>
            <p className="detective-eyebrow">Gazi Üniversitesi · 100. Yıl</p>
            <p className="detective-brand-sub">Dijital Müze Deneyimi</p>
          </div>
        </div>
        <Link href="/klasik" className="detective-link-button">
          2B Klasik Müze
        </Link>
      </header>

      <main className="detective-title-main">
        <section className="detective-title-copy" aria-labelledby="detective-game-title">
          <p className="detective-case-tag">
            {CASE_NUMBER} <span aria-hidden="true">·</span> Eğitsel Keşif Oyunu
          </p>
          <h1 id="detective-game-title" className="detective-title">
            Sanat Tarihi
            <span>Dedektifleri</span>
          </h1>
          <p className="detective-title-lead">
            Üç eserin künyesi silindi. Dönemleri, sanatçıları ve akımları eserlerin
            kendi ipuçlarından yola çıkarak yeniden çöz.
          </p>
          <p className="detective-title-body">
            3B müzede dolaş, eserleri yakından incele, gözlemlerini defterine işle ve
            kanıtlarını birleştirerek çıkarımını yap. Her doğru çözüm yeni bir rozet
            ve kapıları aralar.
          </p>

          <div className="detective-title-actions">
            <button
              type="button"
              className="detective-primary-button"
              onClick={onStart}
              disabled={!hydrated}
            >
              <span>{getStartLabel(stats)}</span>
              <ArrowRightIcon />
            </button>
            <span className="detective-title-meta" aria-live="polite">
              {hydrated ? (
                <>
                  <strong>{caseExhibits.length} eser</strong> · {caseExhibits.length} kanıt ·{" "}
                  {caseExhibits.length} rozet
                </>
              ) : (
                "Dosya hazırlanıyor…"
              )}
            </span>
          </div>

          <ul className="detective-feature-list">
            {START_FEATURES.map((feature) => (
              <li key={feature.title}>
                <span className="detective-feature-icon" aria-hidden="true">
                  {feature.icon}
                </span>
                <span>
                  <strong>{feature.title}</strong>
                  <span>{feature.text}</span>
                </span>
              </li>
            ))}
          </ul>

          <fieldset className="detective-quality-picker">
            <legend>Grafik kalitesi</legend>
            <div className="detective-segmented">
              {QUALITY_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className="detective-segmented-option"
                  aria-pressed={quality === option.value}
                  onClick={() => onQualityChange(option.value)}
                >
                  <span>{option.label}</span>
                  <small>{option.hint}</small>
                </button>
              ))}
            </div>
            <p className="detective-field-hint">
              Yüksek kalite gölgeleri açar ve daha güçlü bir ekran kartı ister.
            </p>
          </fieldset>
        </section>

        <aside className="detective-dossier" aria-label="Vaka dosyası önizlemesi">
          <div className="detective-dossier-folder" aria-hidden="true">
            <span className="detective-dossier-tab">DOSYA 100-01</span>
            <span className="detective-dossier-pin" />
          </div>

          <div className="detective-dossier-gallery">
            {caseExhibits.map((exhibit) => (
              <figure
                key={exhibit.id}
                className={`detective-dossier-card detective-dossier-card--${exhibit.order}`}
              >
                <div className="detective-dossier-image">
                  <Image
                    src={exhibit.image}
                    alt={exhibit.imageAlt}
                    fill
                    sizes="(max-width: 900px) 45vw, 220px"
                    className="detective-dossier-img"
                  />
                </div>
                <figcaption>
                  <span>{exhibit.caseNumber}</span>
                  <strong>{exhibit.title}</strong>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="detective-dossier-summary">
            <p className="detective-dossier-label">Vaka Özeti</p>
            <h2>{CASE_TITLE}</h2>
            <p>
              Müzenin üç salonunda eserlerin dönem ve sanatçı bilgileri kayıp. Dedektif
              defterin boş; ipuçları ise eserlerin kendisinde saklı.
            </p>

            <div className="detective-progress-block">
              <div
                className="detective-progress-track"
                role="progressbar"
                aria-label="Vaka ilerlemesi"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={hasProgress ? stats.completionPercent : 0}
              >
                <span
                  style={{ width: `${hasProgress ? stats.completionPercent : 0}%` }}
                />
              </div>
              <div className="detective-progress-labels">
                <span>Kanıt: {hasProgress ? stats.clueCount : 0}/{stats.totalExhibits}</span>
                <span>Çözüm: {hasProgress ? stats.solvedCount : 0}/{stats.totalExhibits}</span>
              </div>
              {hasProgress && stats.allSolved ? (
                <p className="detective-progress-note detective-progress-note--success">
                  Vaka çözüldü. Galeriye dönüp vaka raporunu inceleyebilirsin.
                </p>
              ) : hasProgress ? (
                <p className="detective-progress-note">
                  Kaydedilen dosyan bulundu; kaldığın yerden devam edebilirsin.
                </p>
              ) : (
                <p className="detective-progress-note">
                  İlerlemen bu tarayıcıda otomatik kaydedilir.
                </p>
              )}
            </div>
          </div>
        </aside>
      </main>

      <footer className="detective-title-footer">
        <span>Gazi Üniversitesi 100. Yıl · Sanat Tarihi Dedektifleri</span>
        <span>WebGL tabanlı 3B deneyim · Klavye, fare ve dokunmatik uyumlu</span>
      </footer>
    </div>
  );
}
