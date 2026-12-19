"use client";

import { useState } from "react";

import type { PathTraceStatus, QualityLevel, ReducedMotionPreference, TimeOfDay } from "../types";
import { MAX_SENSITIVITY, MIN_SENSITIVITY } from "../missions/progress";
import { QUALITY_PROFILES } from "../engine/QualityProfiles";
import { Modal, ModalHeader } from "./Modal";

interface SettingsPanelProps {
  quality: QualityLevel;
  timeOfDay: TimeOfDay;
  audioEnabled: boolean;
  volume: number;
  showFps: boolean;
  reducedMotion: ReducedMotionPreference;
  sensitivity: number;
  pathTraceStatus: PathTraceStatus;
  pathTracingActive: boolean;
  onQualityChange: (quality: QualityLevel) => void;
  onTimeOfDayChange: (timeOfDay: TimeOfDay) => void;
  onToggleAudio: () => void;
  onVolumeChange: (volume: number) => void;
  onToggleFps: () => void;
  onReducedMotionChange: (value: ReducedMotionPreference) => void;
  onSensitivityChange: (value: number) => void;
  onStartPathTracing: () => void;
  onStopPathTracing: () => void;
  onResetProgress: () => void;
  onClose: () => void;
}

const TIME_LABELS: Record<TimeOfDay, string> = {
  day: "Gündüz",
  dusk: "Akşamüstü",
  night: "Gece",
};

const MOTION_LABELS: Record<ReducedMotionPreference, string> = {
  system: "Sistem tercihi",
  reduce: "Hareketi azalt",
  "no-preference": "Hareketi tam göster",
};

export function SettingsPanel(props: SettingsPanelProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <Modal onClose={props.onClose} labelledBy="gazi-settings-title" surfaceClassName="gazi-panel">
      <ModalHeader
        eyebrow="Ayarlar"
        title="Grafik, Ses, Kontrol ve Erişilebilirlik"
        titleId="gazi-settings-title"
        onClose={props.onClose}
      />
      <div className="gazi-panel-body gazi-settings">
        <section>
          <h3>Grafik kalitesi</h3>
          <div className="gazi-segmented" role="group" aria-label="Grafik kalitesi">
            {(Object.keys(QUALITY_PROFILES) as QualityLevel[]).map((level) => (
              <button
                key={level}
                type="button"
                className={`gazi-segment ${props.quality === level ? "is-active" : ""}`}
                aria-pressed={props.quality === level}
                onClick={() => props.onQualityChange(level)}
              >
                {QUALITY_PROFILES[level].label}
              </button>
            ))}
          </div>
          <p className="gazi-note">{QUALITY_PROFILES[props.quality].description}</p>
        </section>

        <section>
          <h3>Günün saati</h3>
          <div className="gazi-segmented" role="group" aria-label="Günün saati">
            {(Object.keys(TIME_LABELS) as TimeOfDay[]).map((time) => (
              <button
                key={time}
                type="button"
                className={`gazi-segment ${props.timeOfDay === time ? "is-active" : ""}`}
                aria-pressed={props.timeOfDay === time}
                onClick={() => props.onTimeOfDayChange(time)}
              >
                {TIME_LABELS[time]}
              </button>
            ))}
          </div>
        </section>

        <section>
          <h3>Fare ve dokunmatik bakış</h3>
          <label className="gazi-slider gazi-slider--sensitivity">
            <span>Hassasiyet</span>
            <input
              type="range"
              min={MIN_SENSITIVITY}
              max={MAX_SENSITIVITY}
              step={0.05}
              value={props.sensitivity}
              onChange={(event) => props.onSensitivityChange(Number(event.target.value))}
              aria-label={`Bakış hassasiyeti: ${props.sensitivity.toFixed(2)} kat`}
            />
            <output>{props.sensitivity.toFixed(2)}×</output>
          </label>
          <div className="gazi-slider-scale" aria-hidden="true">
            <span>Yavaş ({MIN_SENSITIVITY}×)</span>
            <span>Hızlı ({MAX_SENSITIVITY}×)</span>
          </div>
          <p className="gazi-note">
            Sahneye tıklandığında fare kilitlenir ve kilitliyken fare hareketiyle etrafa bakılır.
            Esc kilidi serbest bırakır. Kilit desteklenmiyorsa sahneyi sürükleyerek bakabilirsin.
          </p>
        </section>

        <section>
          <h3>Ses</h3>
          <label className="gazi-toggle">
            <input type="checkbox" checked={props.audioEnabled} onChange={props.onToggleAudio} />
            <span>Ses açık</span>
          </label>
          <label className="gazi-slider">
            <span>Ses seviyesi</span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={Math.round(props.volume * 100)}
              onChange={(event) => props.onVolumeChange(Number(event.target.value) / 100)}
              aria-label="Ses seviyesi"
              disabled={!props.audioEnabled}
            />
            <span>%{Math.round(props.volume * 100)}</span>
          </label>
          <p className="gazi-note">
            Sesler tarayıcıda üretilir ve ilk tıklamadan sonra başlar; otomatik çalmaz.
          </p>
        </section>

        <section>
          <h3>Erişilebilirlik</h3>
          <label className="gazi-toggle">
            <input type="checkbox" checked={props.showFps} onChange={props.onToggleFps} />
            <span>FPS göstergesini göster</span>
          </label>
          <label className="gazi-select">
            <span>Hareket</span>
            <select
              value={props.reducedMotion}
              onChange={(event) =>
                props.onReducedMotionChange(event.target.value as ReducedMotionPreference)
              }
            >
              {(Object.keys(MOTION_LABELS) as ReducedMotionPreference[]).map((value) => (
                <option key={value} value={value}>
                  {MOTION_LABELS[value]}
                </option>
              ))}
            </select>
          </label>
        </section>

        <section>
          <h3>Sinematik ışın izleme (deneysel)</h3>
          <p className="gazi-note">
            Gerçek path tracing yalnızca desteklenen cihazlarda çalışır. Çalışmazsa gerçek zamanlı
            yüksek kalite profiline dönülür ve durum dürüstçe bildirilir. Hareket ettiğinde örnekler
            sıfırlanır.
          </p>
          <div className="gazi-game-actions">
            {!props.pathTracingActive ? (
              <button type="button" className="gazi-secondary-button" onClick={props.onStartPathTracing}>
                Işın İzlemeyi Dene
              </button>
            ) : (
              <button type="button" className="gazi-secondary-button" onClick={props.onStopPathTracing}>
                Işın İzlemeyi Durdur
              </button>
            )}
            <span className="gazi-game-meta">{props.pathTraceStatus.message}</span>
          </div>
        </section>

        <section className="gazi-settings-danger">
          <h3>İlerleme</h3>
          {!confirmReset ? (
            <button type="button" className="gazi-ghost-button" onClick={() => setConfirmReset(true)}>
              İlerlemeyi Sıfırla…
            </button>
          ) : (
            <div className="gazi-confirm">
              <p>Toplanan tüm kanıtlar ve bölüm ilerlemesi silinecek. Tercihler korunur. Emin misin?</p>
              <div className="gazi-game-actions">
                <button
                  type="button"
                  className="gazi-danger-button"
                  onClick={() => {
                    props.onResetProgress();
                    setConfirmReset(false);
                  }}
                >
                  Evet, Sıfırla
                </button>
                <button type="button" className="gazi-ghost-button" onClick={() => setConfirmReset(false)}>
                  Vazgeç
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </Modal>
  );
}
