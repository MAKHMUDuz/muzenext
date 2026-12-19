"use client";

import Link from "next/link";
import { useState } from "react";

import type { QualityLevel } from "../types";
import { CloseIcon } from "./Icons";
import { Modal } from "./Modal";

interface SettingsPanelProps {
  quality: QualityLevel;
  reducedMotion: boolean;
  allSolved: boolean;
  onQualityChange: (quality: QualityLevel) => void;
  onOpenReport: () => void;
  onResetProgress: () => void;
  onClose: () => void;
}

const QUALITY_OPTIONS: { value: QualityLevel; label: string; hint: string }[] = [
  { value: "low", label: "Düşük", hint: "En yüksek performans" },
  { value: "balanced", label: "Dengeli", hint: "Önerilen" },
  { value: "high", label: "Yüksek", hint: "Gölgeler ve detay" },
];

export function SettingsPanel({
  quality,
  reducedMotion,
  allSolved,
  onQualityChange,
  onOpenReport,
  onResetProgress,
  onClose,
}: SettingsPanelProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <Modal
      onClose={onClose}
      labelledBy="settings-title"
      layerClassName="detective-layer-drawer"
      surfaceClassName="detective-drawer-surface"
    >
      <header className="detective-drawer-head">
        <div>
          <p className="detective-eyebrow">Ayarlar</p>
          <h2 id="settings-title">Galeri Seçenekleri</h2>
        </div>
        <button
          type="button"
          className="detective-icon-button"
          onClick={onClose}
          aria-label="Ayarları kapat"
        >
          <CloseIcon />
        </button>
      </header>

      <div className="detective-drawer-body">
        <section className="detective-settings-section" aria-labelledby="quality-title">
          <h3 id="quality-title">Grafik Kalitesi</h3>
          <p className="detective-settings-note">
            Kalite değiştiğinde 3B galeri kısa süreliğine yeniden yüklenir; ilerlemen
            korunur.
          </p>
          <div className="detective-segmented detective-segmented--vertical">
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
        </section>

        <section className="detective-settings-section" aria-labelledby="access-title">
          <h3 id="access-title">Erişilebilirlik</h3>
          <ul className="detective-settings-list">
            <li>
              <strong>Hareketi azaltma:</strong>{" "}
              {reducedMotion ? "Sistemden algılandı ve etkin." : "Sistem ayarlarına göre uygulanır."}
            </li>
            <li>
              <strong>Klavye:</strong> Tüm paneller Tab, Shift+Tab, Enter ve Esc ile
              kullanılabilir.
            </li>
            <li>
              <strong>Dokunmatik:</strong> Yön tuşları ve İncele düğmesi ekranda görünür.
            </li>
            <li>
              <strong>3B&apos;siz alternatif:</strong>{" "}
              <Link href="/klasik" className="detective-inline-link">
                Klasik 2B müzeyi aç
              </Link>
            </li>
          </ul>
        </section>

        {allSolved && (
          <section className="detective-settings-section">
            <h3>Vaka Raporu</h3>
            <button
              type="button"
              className="detective-secondary-button detective-secondary-button--full"
              onClick={onOpenReport}
            >
              Vaka Raporunu Görüntüle
            </button>
          </section>
        )}

        <section className="detective-settings-section detective-settings-danger">
          <h3>Vaka Dosyası</h3>
          {confirmReset ? (
            <div className="detective-confirm-box" role="alertdialog" aria-label="Sıfırlama onayı">
              <p>
                Tüm kanıtlar, çözümler ve rozetler silinecek. Emin misin?
              </p>
              <div className="detective-confirm-actions">
                <button
                  type="button"
                  className="detective-danger-button"
                  onClick={() => {
                    setConfirmReset(false);
                    onResetProgress();
                  }}
                >
                  Evet, Sıfırla
                </button>
                <button
                  type="button"
                  className="detective-ghost-button"
                  onClick={() => setConfirmReset(false)}
                >
                  Vazgeç
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="detective-ghost-button detective-ghost-button--danger"
              onClick={() => setConfirmReset(true)}
            >
              İlerlemeyi Sıfırla
            </button>
          )}
        </section>
      </div>
    </Modal>
  );
}
