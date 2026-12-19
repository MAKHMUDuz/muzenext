"use client";

import Image from "next/image";

import { architectureFeatures } from "../data/architecture";
import { getFigure } from "../data/figures";
import { getFact } from "../data/facts";
import { infoPanels } from "../data/infoPanels";
import { getSource } from "../data/sources";
import { Modal, ModalHeader } from "./Modal";

interface InfoPanelProps {
  hotspotId: string;
  onClose: () => void;
}

export function InfoPanel({ hotspotId, onClose }: InfoPanelProps) {
  const panel = infoPanels[hotspotId];
  if (!panel) {
    return null;
  }
  const figures = (panel.figureIds ?? []).map(getFigure).filter((figure) => figure !== undefined);
  const features = (panel.architectureIds ?? [])
    .map((id) => architectureFeatures.find((feature) => feature.id === id))
    .filter((feature) => feature !== undefined);
  const facts = panel.factIds.map(getFact).filter((fact) => fact !== undefined);
  const sources = panel.sourceIds.map(getSource).filter((source) => source !== undefined);

  return (
    <Modal onClose={onClose} labelledBy="gazi-info-title" surfaceClassName="gazi-panel gazi-panel--document">
      <ModalHeader
        eyebrow={panel.eyebrow}
        title={panel.title}
        titleId="gazi-info-title"
        onClose={onClose}
      />

      <div className="gazi-panel-body">
        {panel.dateLabel && <p className="gazi-date-chip">{panel.dateLabel}</p>}
        <p className="gazi-lead">{panel.lead}</p>

        {panel.visual === "photo-compare" && panel.comparisonImage && (
          <section className="gazi-compare" aria-label="Eski fotoğraf karşılaştırması">
            <figure className="gazi-compare-figure">
              <Image
                src={panel.comparisonImage.src}
                alt={panel.comparisonImage.alt}
                width={700}
                height={370}
                className="gazi-compare-image"
              />
              <figcaption>
                <strong>Eski fotoğraf</strong>
                {panel.comparisonImage.caption}
              </figcaption>
            </figure>
            <div className="gazi-compare-reconstruction" aria-label="3B rekonstrüksiyon">
              <span className="gazi-compare-badge">Yeni · 3B</span>
              <p>
                Oyun sahnesindeki bina dijital rekonstrüksiyondur: resmî tarife dayalı kütle ve
                cephe yorumu, ölçülü rölöve değildir.
              </p>
            </div>
            <p className="gazi-note">{panel.comparisonImage.note}</p>
          </section>
        )}

        {panel.visual === "quote" && (
          <blockquote className="gazi-quote">
            “Bir millet savaş meydanlarında ne kadar parlak zaferler elde ederse etsin o zaferlerin
            devamlı sonuç vermesi ancak irfan ordusuyla mümkündür.”
            <cite>Gazi Mustafa Kemal Atatürk · resmî müze sayfasında aktarılan söz</cite>
          </blockquote>
        )}

        {panel.visual === "atelier" && (
          <div className="gazi-visual-note gazi-visual-note--atelier" aria-hidden="true">
            <span>1932</span>
            <p>Şövale · boya · çizim masası</p>
          </div>
        )}

        {panel.visual === "case" && (
          <div className="gazi-visual-note gazi-visual-note--case" aria-hidden="true">
            <span>1934</span>
            <p>Koridor vitrini · belgeler · fotoğraflar</p>
          </div>
        )}

        <div className="gazi-prose">
          {panel.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 40)}>{paragraph}</p>
          ))}
        </div>

        {panel.reconstructionNotice && (
          <p className="gazi-reconstruction-notice">
            <strong>Rekonstrüksiyon notu:</strong> {panel.reconstructionNotice}
          </p>
        )}

        {figures.length > 0 && (
          <section className="gazi-figures" aria-label="Belge tabanlı kişi kartları">
            <h3>Belge Tabanlı Kişi Kartları</h3>
            <p className="gazi-note">
              Tarihî kişiler oyunda konuşturulmaz; kartlar yalnızca resmî kaynaklardaki bilgileri
              aktarır.
            </p>
            {figures.map((figure) => (
              <article key={figure.id} className="gazi-figure-card">
                <header>
                  <h4>{figure.name}</h4>
                  <span className="gazi-tag">{figure.role}</span>
                </header>
                <p>{figure.description}</p>
                <a href={figure.sourceUrl} target="_blank" rel="noreferrer">
                  Kaynak: {figure.sourceTitle}
                </a>
              </article>
            ))}
          </section>
        )}

        {features.length > 0 && (
          <section className="gazi-fact-grid" aria-label="Mimari özellikler">
            {features.map((feature) => (
              <article key={feature.id} className="gazi-fact-card">
                <h4>{feature.title}</h4>
                <p>{feature.description}</p>
                {feature.reconstructed && (
                  <span className="gazi-tag gazi-tag--muted">Dijital rekonstrüksiyon</span>
                )}
              </article>
            ))}
          </section>
        )}

        {facts.length > 0 && (
          <section className="gazi-facts-list" aria-label="Tarihî bilgiler">
            <h3>Belgelenen Bilgiler</h3>
            <ul>
              {facts.map((fact) => (
                <li key={fact.id}>
                  <strong>{fact.title}</strong>
                  {fact.year && <span className="gazi-fact-date">{fact.year}</span>}
                  <p>{fact.shortDescription}</p>
                  <a href={fact.sourceUrl} target="_blank" rel="noreferrer">
                    {fact.sourceTitle}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <footer className="gazi-source-footer">
          <h3>Kaynaklar</h3>
          <ul>
            {sources.map((source) => (
              <li key={source.id}>
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.title}
                </a>
                <span>{source.publisher}</span>
              </li>
            ))}
          </ul>
        </footer>
      </div>
    </Modal>
  );
}
