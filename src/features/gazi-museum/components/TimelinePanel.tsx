"use client";

import { timelineEvents } from "../data/timeline";
import { Modal, ModalHeader } from "./Modal";

interface TimelinePanelProps {
  onClose: () => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  institution: "Kurum",
  architecture: "Mimarlık",
  ataturk: "Atatürk",
  "art-education": "Sanat Eğitimi",
  museum: "Müze",
  collection: "Koleksiyon",
};

export function TimelinePanel({ onClose }: TimelinePanelProps) {
  return (
    <Modal onClose={onClose} labelledBy="gazi-timeline-title" surfaceClassName="gazi-panel gazi-panel--wide">
      <ModalHeader
        eyebrow="Tarihî Zaman Çizelgesi"
        title="1926'dan 2026'ya"
        titleId="gazi-timeline-title"
        onClose={onClose}
      />
      <div className="gazi-panel-body">
        <p className="gazi-lead">
          Kuruluş, temel atma ve eğitimin başlangıcı ayrı tarihlerdir. Aşağıdaki çizelge resmî
          kaynaklardaki tarihleri kronolojik olarak verir.
        </p>
        <ol className="gazi-timeline">
          {timelineEvents.map((event) => (
            <li key={event.id} className="gazi-timeline-item">
              <span className="gazi-timeline-year">{event.year}</span>
              <div className="gazi-timeline-content">
                <header>
                  <h3>{event.title}</h3>
                  <span className="gazi-tag">{CATEGORY_LABELS[event.category] ?? event.category}</span>
                </header>
                <p>{event.description}</p>
                {event.detail && <p className="gazi-note">{event.detail}</p>}
                <a href={event.sourceUrl} target="_blank" rel="noreferrer">
                  Kaynak: {event.sourceTitle}
                </a>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Modal>
  );
}
