"use client";

import { CASE_NUMBER, CASE_TITLE } from "../data/case";
import { CloseIcon } from "./Icons";
import { Modal } from "./Modal";

interface MissionPanelProps {
  onClose: () => void;
}

const MISSION_STEPS = [
  {
    number: "01",
    title: "Galeride eseri bul",
    text: "Müzede yürüyüp eserin önündeki halkaya yaklaş. Halka altın renkteyse eser henüz incelenmedi.",
  },
  {
    number: "02",
    title: "Gözlemlerini incele",
    text: "Eseri açtığında gözlem notlarını oku ve kanıtı dedektif defterine ekle.",
  },
  {
    number: "03",
    title: "Çıkarımını yap",
    text: "Kanıtına dayanarak doğru seçeneği işaretle. Yanlış cevap hakkın var; ipuçlarına geri dönebilirsin.",
  },
  {
    number: "04",
    title: "Künyeyi restore et",
    text: "Doğru çıkarım eserin müze künyesini onarır, bir rozet kazandırır ve ilerlemeni kaydeder.",
  },
];

export function MissionPanel({ onClose }: MissionPanelProps) {
  return (
    <Modal
      onClose={onClose}
      labelledBy="mission-title"
      layerClassName="detective-layer-center"
      surfaceClassName="detective-mission-surface"
    >
      <button
        type="button"
        className="detective-icon-button detective-mission-close"
        onClick={onClose}
        aria-label="Vaka dosyasını kapat"
      >
        <CloseIcon />
      </button>

      <header className="detective-mission-head">
        <p className="detective-eyebrow">
          {CASE_NUMBER} · Görev Tanımı
        </p>
        <h2 id="mission-title">{CASE_TITLE}</h2>
        <p>
          Gazi Üniversitesi Sanal Müzesi&apos;nde üç eserin künyesi silinmiş. Her eserde
          dönemini, sanatçısını ve akımını ele veren görsel ipuçları var. Görevin, bu
          ipuçlarını toplayıp sanat tarihi bilginle doğru çıkarımları yapmak.
        </p>
      </header>

      <ol className="detective-mission-steps">
        {MISSION_STEPS.map((step) => (
          <li key={step.number}>
            <span aria-hidden="true">{step.number}</span>
            <div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="detective-mission-columns">
        <section aria-labelledby="mission-controls-title">
          <h3 id="mission-controls-title">Kontroller</h3>
          <dl className="detective-controls-list">
            <div>
              <dt>
                <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> / oklar
              </dt>
              <dd>Galeride yürü</dd>
            </div>
            <div>
              <dt>
                <kbd>Shift</kbd>
              </dt>
              <dd>Hızlı yürü</dd>
            </div>
            <div>
              <dt>
                <kbd>E</kbd> / <kbd>Enter</kbd> / tıklama
              </dt>
              <dd>Eseri incele</dd>
            </div>
            <div>
              <dt>Zemin tıklaması</dt>
              <dd>Hedefe yürü</dd>
            </div>
            <div>
              <dt>
                <kbd>Esc</kbd>
              </dt>
              <dd>Açık paneli kapat</dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="mission-legend-title">
          <h3 id="mission-legend-title">Halka Renkleri</h3>
          <ul className="detective-legend">
            <li>
              <span className="detective-legend-dot detective-legend-dot--locked" />
              Altın: Eser henüz incelenmedi
            </li>
            <li>
              <span className="detective-legend-dot detective-legend-dot--investigated" />
              Turkuaz: Kanıt toplandı, çıkarım bekliyor
            </li>
            <li>
              <span className="detective-legend-dot detective-legend-dot--solved" />
              Yeşil: Künye restore edildi
            </li>
          </ul>
          <p className="detective-mission-tip">
            Dokunmatik cihazlarda ekranın sol altındaki yön tuşları ve sağ alttaki
            İncele düğmesi kullanılabilir.
          </p>
        </section>
      </div>
    </Modal>
  );
}
