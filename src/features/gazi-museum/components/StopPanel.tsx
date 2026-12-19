"use client";

import { useEffect, useId, useRef } from "react";
import { gsap } from "gsap";

import type { EpisodeStop, HistoricalFact } from "../types";
import {
  ARCHITECTURE_FEATURES,
  getFact,
  requireFact,
} from "../data/episode";
import { requireSource } from "../data/sources";
import { CheckIcon, CompassIcon } from "./Icons";
import { Modal, ModalHeader } from "./Modal";

interface StopPanelProps {
  stop: EpisodeStop;
  reducedMotion: boolean;
  onClose: () => void;
}

const CONFIDENCE_LABELS: Record<HistoricalFact["confidence"], string> = {
  verified: "Doğrulanmış",
  "needs-review": "İncelemede",
};

/**
 * Evidence panel for one Episode 1 stop. All historical statements are pulled
 * from data/episode.ts facts and linked to official gazi.edu.tr sources.
 */
export function StopPanel({ stop, reducedMotion, onClose }: StopPanelProps) {
  const facts = stop.factIds
    .map((id) => getFact(id))
    .filter((fact): fact is HistoricalFact => fact !== undefined);
  const sources = stop.sourceIds.map((id) => requireSource(id));

  return (
    <Modal
      onClose={onClose}
      labelledBy="gazi-stop-title"
      surfaceClassName="gazi-panel gazi-panel--stop"
    >
      <ModalHeader
        eyebrow={`BÖLÜM 1 · KANIT ${stop.order}/4`}
        title={stop.title}
        titleId="gazi-stop-title"
        onClose={onClose}
        closeLabel="Kanıt panelini kapat"
      />
      <div className="gazi-panel-body gazi-stop-panel">
        <div className="gazi-stop-banner">
          <span className="gazi-stop-evidence">
            <CheckIcon width={15} height={15} /> {stop.evidenceLabel}
          </span>
          <span className="gazi-chip">{stop.year}</span>
        </div>

        <div className="gazi-stop-blocks">
          {stop.blocks.map((block) => (
            <section key={block.heading ?? block.text} className="gazi-stop-block">
              {block.heading && <h3>{block.heading}</h3>}
              <p>{block.text}</p>
            </section>
          ))}
          {stop.extraNote && (
            <p className="gazi-stop-extra">
              <strong>Not:</strong> {stop.extraNote}
            </p>
          )}
        </div>

        <StopVisual stop={stop} reducedMotion={reducedMotion} />

        <section className="gazi-stop-notes" aria-label="Kaynak ve yorum notları">
          <h3>Kaynak Notları</h3>
          <ul>
            {stop.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>

        <section className="gazi-stop-facts" aria-label="Tarihî kayıtlar">
          <h3>Tarihî Kayıtlar</h3>
          <ul className="gazi-stop-fact-list">
            {facts.map((fact) => (
              <li key={fact.id} className="gazi-stop-fact">
                <div className="gazi-stop-fact-head">
                  <div>
                    <span className="gazi-stop-fact-year">{fact.year}</span>
                    <h4>{fact.title}</h4>
                  </div>
                  <span
                    className={`gazi-confidence gazi-confidence--${
                      fact.confidence === "verified" ? "verified" : "review"
                    }`}
                  >
                    {CONFIDENCE_LABELS[fact.confidence]}
                  </span>
                </div>
                <p>{fact.fullDescription}</p>
                <a
                  className="gazi-stop-source-link"
                  href={fact.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {fact.sourceTitle}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <footer className="gazi-stop-sources">
          <h3>Resmî Kaynaklar</h3>
          <ul>
            {sources.map((source) => (
              <li key={source.id}>
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.title}
                </a>
                <span>
                  {source.publisher} · Erişim: {source.accessedAt}
                </span>
              </li>
            ))}
          </ul>
        </footer>
      </div>
    </Modal>
  );
}

function StopVisual({ stop, reducedMotion }: { stop: EpisodeStop; reducedMotion: boolean }) {
  switch (stop.visual) {
    case "archive-table":
      return (
        <section className="gazi-stop-visual gazi-stop-visual--archive" aria-label="Arşiv kaydı özeti">
          <h3>Arşiv Kaydı Özeti</h3>
          <div className="gazi-stop-table-wrap">
            <table className="gazi-stop-table">
              <tbody>
                <tr>
                  <th scope="row">Kurum</th>
                  <td>Orta Muallim Mektebi</td>
                </tr>
                <tr>
                  <th scope="row">Açılış</th>
                  <td>1926 · Konya</td>
                </tr>
                <tr>
                  <th scope="row">Amaç</th>
                  <td>Orta dereceli okullara öğretmen yetiştirmek</td>
                </tr>
                <tr>
                  <th scope="row">İlk dönem</th>
                  <td>Türkçe Bölümü</td>
                </tr>
                <tr>
                  <th scope="row">Miras</th>
                  <td>Gazi Eğitim Fakültesi geleneğinin temeli</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="gazi-stop-visual-note">
            Bu tablo, resmî Gazi Eğitim Fakültesi tarihçesindeki bilgilerin okunabilir bir
            özetidir; belgenin tıpkıbasımı değildir.
          </p>
        </section>
      );
    case "journey-map":
      return <JourneyMap reducedMotion={reducedMotion} />;
    case "foundation-plan":
      return <FoundationPlan />;
    case "service-building":
      return <ServiceBuildingCard />;
    case "interior-exhibits":
      return <InteriorExhibits stop={stop} />;
    default:
      return null;
  }
}

function ServiceBuildingCard() {
  return (
    <section className="gazi-stop-visual gazi-service-card" aria-label="1930 eğitim durağı">
      <p className="gazi-eyebrow">YENİ YERİNDE EĞİTİM</p>
      <strong>1930</strong>
      <span className="gazi-service-card-line" aria-hidden="true" />
      <p>Yapım tamamlandı. Okul, öğretmen yetiştirme faaliyetlerini Ankara&apos;daki yeni binasında sürdürdü.</p>
      <small>Temsilî dijital anlatım · tarihî iç mekânın tıpkı canlandırması değildir.</small>
    </section>
  );
}

function JourneyMap({ reducedMotion }: { reducedMotion: boolean }) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, "");
  const pathRef = useRef<SVGPathElement>(null);
  const headRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const path = pathRef.current;
    const head = headRef.current;
    if (!path || !head) {
      return;
    }
    if (reducedMotion) {
      path.style.strokeDasharray = "none";
      path.style.strokeDashoffset = "0";
      head.style.opacity = "1";
      return;
    }
    const length = path.getTotalLength();
    path.style.strokeDasharray = `${length}`;
    path.style.strokeDashoffset = `${length}`;
    head.style.opacity = "0";
    const tween = gsap.timeline({ defaults: { ease: "power2.inOut" } });
    tween
      .to(path, { strokeDashoffset: 0, duration: 1.3 })
      .to(head, { opacity: 1, duration: 0.35 }, "-=0.15");
    return () => {
      tween.kill();
    };
  }, [reducedMotion]);

  return (
    <section className="gazi-stop-visual gazi-stop-visual--journey" aria-label="Konya'dan Ankara'ya geçiş şeması">
      <h3>Konya → Ankara</h3>
      <svg
        className="gazi-journey-svg"
        viewBox="0 0 640 250"
        role="img"
        aria-labelledby={`journey-title-${uid} journey-desc-${uid}`}
      >
        <title id={`journey-title-${uid}`}>1927–1928 yılında Konya&apos;dan Ankara&apos;ya geçiş</title>
        <desc id={`journey-desc-${uid}`}>
          Şematik yön gösterimi: Konya&apos;dan başlayan çizgi Ankara&apos;ya uzanır. Ölçekli bir harita
          değildir.
        </desc>
        <defs>
          <linearGradient id={`journey-bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0e1623" />
            <stop offset="100%" stopColor="#182234" />
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="638" height="248" rx="12" fill={`url(#journey-bg-${uid})`} stroke="rgba(185,147,76,0.3)" />
        {/* Subtle grid */}
        {[80, 160, 240, 320, 400, 480, 560].map((x) => (
          <line key={`x-${x}`} x1={x} y1="16" x2={x} y2="234" stroke="rgba(185,174,150,0.08)" />
        ))}
        {[60, 120, 180].map((y) => (
          <line key={`y-${y}`} x1="16" y1={y} x2="624" y2={y} stroke="rgba(185,174,150,0.08)" />
        ))}

        <path
          ref={pathRef}
          d="M 118 172 C 230 212, 372 186, 508 96"
          fill="none"
          stroke="#e3c179"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <g ref={headRef}>
          <path d="M 492 96 L 512 88 L 506 110" fill="none" stroke="#e3c179" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>

        <g>
          <circle cx="118" cy="172" r="25" fill="rgba(185,147,76,0.14)" stroke="#e3c179" strokeWidth="1.5" />
          <circle cx="118" cy="172" r="6" fill="#e3c179" />
          <text x="118" y="222" textAnchor="middle" fill="#f2ead8" fontSize="19" fontFamily="Georgia, serif" fontWeight="600">
            KONYA
          </text>
          <text x="118" y="241" textAnchor="middle" fill="#b9ae96" fontSize="11.5" fontFamily="ui-sans-serif, system-ui">
            1926 · Orta Muallim Mektebi
          </text>
        </g>
        <g>
          <circle cx="508" cy="96" r="25" fill="rgba(185,147,76,0.14)" stroke="#e3c179" strokeWidth="1.5" />
          <circle cx="508" cy="96" r="6" fill="#e3c179" />
          <text x="508" y="52" textAnchor="middle" fill="#f2ead8" fontSize="19" fontFamily="Georgia, serif" fontWeight="600">
            ANKARA
          </text>
          <text x="508" y="142" textAnchor="middle" fill="#b9ae96" fontSize="11.5" fontFamily="ui-sans-serif, system-ui">
            1927–1928 · Pedagoji Bölümü
          </text>
        </g>
        <text x="320" y="148" textAnchor="middle" fill="#e3c179" fontSize="12.5" fontFamily="ui-sans-serif, system-ui" letterSpacing="1.5">
          1927–1928 ÖĞRETİM YILI
        </text>
      </svg>
      <p className="gazi-stop-visual-note">
        Şematik yön gösterimi: okulun Ankara&apos;ya taşındığı öğretim yılını ve aynı yıl açılan
        Pedagoji Bölümünü gösterir; ölçekli coğrafya haritası değildir.
      </p>
    </section>
  );
}

function FoundationPlan() {
  return (
    <section className="gazi-stop-visual gazi-stop-visual--plan" aria-label="Tarihî bina mimari şeması">
      <h3>Mimari Plan ve Cephe Şeması</h3>
      <svg
        className="gazi-plan-svg"
        viewBox="0 0 640 250"
        role="img"
        aria-labelledby="plan-svg-title plan-svg-desc"
      >
        <title id="plan-svg-title">Tarihî binanın simetrik planı ve kemerli giriş cephesi</title>
        <desc id="plan-svg-desc">
          Solda orta doğrultuya göre simetrik plan şeması, sağda beş sivri kemerli giriş revakını
          gösteren temsilî cephe çizimi.
        </desc>
        <rect x="1" y="1" width="638" height="248" rx="12" fill="#0e1623" stroke="rgba(185,147,76,0.3)" />

        {/* --- Plan (left) --- */}
        <g>
          <line x1="160" y1="28" x2="160" y2="204" stroke="#e3c179" strokeWidth="1" strokeDasharray="5 5" opacity="0.75" />
          <text x="160" y="20" textAnchor="middle" fill="#e3c179" fontSize="10.5" fontFamily="ui-sans-serif, system-ui" letterSpacing="1">
            SİMETRİ EKSENİ
          </text>
          {/* wings */}
          <rect x="30" y="82" width="64" height="62" fill="rgba(185,147,76,0.12)" stroke="#c7a35c" strokeWidth="1.6" />
          <rect x="226" y="82" width="64" height="62" fill="rgba(185,147,76,0.12)" stroke="#c7a35c" strokeWidth="1.6" />
          {/* central mass protruding front (down) and back (up) */}
          <rect x="94" y="70" width="132" height="86" fill="rgba(227,193,121,0.16)" stroke="#e3c179" strokeWidth="1.8" />
          <rect x="118" y="52" width="84" height="18" fill="rgba(227,193,121,0.2)" stroke="#e3c179" strokeWidth="1.4" />
          <rect x="118" y="156" width="84" height="18" fill="rgba(227,193,121,0.2)" stroke="#e3c179" strokeWidth="1.4" />
          <line x1="30" y1="113" x2="94" y2="113" stroke="rgba(199,163,92,0.5)" strokeWidth="1" />
          <line x1="226" y1="113" x2="290" y2="113" stroke="rgba(199,163,92,0.5)" strokeWidth="1" />
          <text x="160" y="215" textAnchor="middle" fill="#b9ae96" fontSize="11.5" fontFamily="ui-sans-serif, system-ui">
            PLAN · orta bölüm ön ve arkada taşar
          </text>
        </g>

        <line x1="318" y1="28" x2="318" y2="232" stroke="rgba(185,174,150,0.2)" strokeWidth="1" />

        {/* --- Front elevation (right) --- */}
        <g>
          {/* main body */}
          <rect x="356" y="112" width="250" height="86" fill="rgba(185,147,76,0.1)" stroke="#c7a35c" strokeWidth="1.6" />
          {/* central raised mass */}
          <rect x="444" y="64" width="74" height="134" fill="rgba(227,193,121,0.16)" stroke="#e3c179" strokeWidth="1.8" />
          <rect x="456" y="52" width="50" height="12" fill="rgba(227,193,121,0.24)" stroke="#e3c179" strokeWidth="1.2" />
          {/* side parapets */}
          <line x1="356" y1="112" x2="444" y2="112" stroke="#c7a35c" strokeWidth="1.4" />
          <line x1="518" y1="112" x2="606" y2="112" stroke="#c7a35c" strokeWidth="1.4" />
          {/* five pointed arches on entry front */}
          {[0, 1, 2, 3, 4].map((i) => {
            const x = 368 + i * 46.5;
            return (
              <path
                key={i}
                d={`M ${x} 198 L ${x} 156 Q ${x + 6} 136 ${x + 18.5} 124 Q ${x + 31} 136 ${x + 37} 156 L ${x + 37} 198`}
                fill="rgba(14,22,35,0.85)"
                stroke="#e3c179"
                strokeWidth="1.6"
              />
            );
          })}
          <line x1="356" y1="118" x2="606" y2="118" stroke="rgba(227,193,121,0.55)" strokeWidth="1" />
          <text x="481" y="215" textAnchor="middle" fill="#b9ae96" fontSize="11.5" fontFamily="ui-sans-serif, system-ui">
            ÖN CEPHE · beş sivri kemerli mermer revak
          </text>
        </g>
      </svg>
      <p className="gazi-stop-visual-note">
        Temsilî mimari şema; resmî tarife dayanır, rölöve çizimi değildir. 8 Ağustos 1927, saat
        17.00 · Mimar Kemaleddin&apos;in son eserlerinden biri.
      </p>
      <ul className="gazi-arch-features">
        {ARCHITECTURE_FEATURES.map((feature) => (
          <li key={feature.id}>
            <strong>{feature.title}</strong>
            <span>{feature.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function InteriorExhibits({ stop }: { stop: EpisodeStop }) {
  const service = requireFact("fact-1930-service");
  const art = requireFact("fact-1932-art");
  const founders = requireFact("fact-1932-art-founders");
  return (
    <section className="gazi-stop-visual gazi-stop-visual--interior" aria-label="Temsilî iç mekân sergi durakları">
      <div className="gazi-interior-notice" role="note">
        <CompassIcon width={16} height={16} />
        <p>
          <strong>Temsilî dijital canlandırma:</strong> {stop.notes[0]}
        </p>
      </div>
      <div className="gazi-exhibit-grid">
        <article className="gazi-exhibit-card">
          <p className="gazi-exhibit-year">1930</p>
          <h4>Yeni Hizmet Binası</h4>
          <p>{stop.blocks[0]?.text ?? service.shortDescription}</p>
          <span className="gazi-exhibit-source">{service.sourceTitle}</span>
        </article>
        <article className="gazi-exhibit-card">
          <p className="gazi-exhibit-year">1932</p>
          <h4>Resim-İş Eğitimi</h4>
          <p>{stop.blocks[1]?.text ?? art.shortDescription}</p>
          <p className="gazi-exhibit-footnote">{founders.shortDescription}</p>
          <span className="gazi-exhibit-source">{art.sourceTitle}</span>
        </article>
      </div>
    </section>
  );
}
