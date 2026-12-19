"use client";

import Image from "next/image";

import { evidenceList } from "../data/evidence";
import { missions } from "../data/missions";
import type { Evidence } from "../types";
import { Modal, ModalHeader } from "./Modal";

interface EvidencePanelProps {
  evidenceIds: string[];
  onClose: () => void;
}

export function EvidencePanel({ evidenceIds, onClose }: EvidencePanelProps) {
  const collected = new Set(evidenceIds);
  const items = evidenceList.filter((item) => collected.has(item.id));
  const groups = missions
    .map((mission) => ({
      mission,
      items: items.filter((item) => item.missionId === mission.id),
    }))
    .filter((group) => group.items.length > 0);
  const bonus = items.filter((item) => item.bonus);

  return (
    <Modal onClose={onClose} labelledBy="gazi-evidence-title" surfaceClassName="gazi-panel gazi-panel--wide">
      <ModalHeader
        eyebrow="Kanıt Defteri"
        title={`Toplanan Belgeler (${items.length})`}
        titleId="gazi-evidence-title"
        onClose={onClose}
      />
      <div className="gazi-panel-body">
        {items.length === 0 ? (
          <p className="gazi-empty">
            Henüz belge yok. Avludaki taşları ve sergi salonundaki istasyonları inceleyerek kanıt
            toplayabilirsin.
          </p>
        ) : (
          <>
            {groups.map((group) => (
              <section key={group.mission.id} className="gazi-evidence-group">
                <h3>
                  {group.mission.chapter} · {group.mission.title}
                </h3>
                <ul className="gazi-evidence-list">
                  {group.items.map((item) => (
                    <EvidenceCard key={item.id} evidence={item} />
                  ))}
                </ul>
              </section>
            ))}
            {bonus.length > 0 && (
              <p className="gazi-note">
                {bonus.length} bonus belge toplandı; bunlar ana görevler için zorunlu değildir.
              </p>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}

function EvidenceCard({ evidence }: { evidence: Evidence }) {
  return (
    <li className="gazi-evidence-card">
      {evidence.image && (
        <Image
          src={evidence.image}
          alt={evidence.imageAlt ?? evidence.title}
          width={160}
          height={110}
          className="gazi-evidence-thumb"
        />
      )}
      <div>
        <header>
          <h4>{evidence.title}</h4>
          {evidence.historicalDate && <span className="gazi-fact-date">{evidence.historicalDate}</span>}
          {evidence.bonus && <span className="gazi-tag gazi-tag--muted">Bonus</span>}
        </header>
        <p>{evidence.description}</p>
        <a href={evidence.sourceUrl} target="_blank" rel="noreferrer">
          {evidence.sourceTitle}
        </a>
      </div>
    </li>
  );
}
