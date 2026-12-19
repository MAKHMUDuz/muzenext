"use client";

import type { MissionProgressInfo } from "../types";
import { CheckIcon, LockIcon, TrophyIcon } from "./Icons";
import { Modal, ModalHeader } from "./Modal";

interface MissionsPanelProps {
  missionInfos: MissionProgressInfo[];
  evidenceIds: Set<string>;
  timelineSolved: boolean;
  observatorySolved: boolean;
  routeSolved: boolean;
  onClose: () => void;
}

export function MissionsPanel({
  missionInfos,
  evidenceIds,
  timelineSolved,
  observatorySolved,
  routeSolved,
  onClose,
}: MissionsPanelProps) {
  const isObjectiveDone = (missionId: string, objectiveEvidenceId?: string): boolean => {
    if (!objectiveEvidenceId) return false;
    switch (missionId) {
      case "m2-ogretmenler":
        return timelineSolved && evidenceIds.has(objectiveEvidenceId);
      case "m3-gozlemevi":
        return objectiveEvidenceId === "ev-observatory-reason"
          ? observatorySolved
          : evidenceIds.has(objectiveEvidenceId);
      case "m5-yolculuk":
        return evidenceIds.has(objectiveEvidenceId) && (objectiveEvidenceId !== "ev-1937-core" || routeSolved);
      default:
        return evidenceIds.has(objectiveEvidenceId);
    }
  };

  return (
    <Modal onClose={onClose} labelledBy="gazi-missions-title" surfaceClassName="gazi-panel gazi-panel--wide">
      <ModalHeader
        eyebrow="Görev Defteri"
        title="Yedi Bölüm ve Dijital Arşiv"
        titleId="gazi-missions-title"
        onClose={onClose}
      />
      <div className="gazi-panel-body">
        <p className="gazi-lead">
          Her bölüm belgelerle tamamlanır. Belgeleri topladıkça rozetler açılır; final defteri için
          yedi bölümün tamamlanması gerekir.
        </p>
        <ol className="gazi-mission-list">
          {missionInfos.map((info, index) => {
            const previous = missionInfos[index - 1];
            const locked =
              info.mission.final ? !missionInfos.slice(0, -1).every((item) => item.completed) : false;
            return (
              <li key={info.mission.id} className={`gazi-mission-card ${info.completed ? "is-complete" : ""}`}>
                <header>
                  <span className="gazi-mission-order">{info.mission.order}</span>
                  <div>
                    <p className="gazi-eyebrow">
                      {info.mission.chapter} · {info.mission.historicDates}
                    </p>
                    <h3>{info.mission.title}</h3>
                    <p className="gazi-mission-subtitle">{info.mission.subtitle}</p>
                  </div>
                  <span className={`gazi-mission-state ${info.completed ? "is-done" : ""}`}>
                    {info.completed ? <CheckIcon width={16} height={16} /> : locked ? <LockIcon width={16} height={16} /> : `${info.collected}/${info.total}`}
                  </span>
                </header>
                <p className="gazi-mission-description">{info.mission.description}</p>
                <div className="gazi-hud-progress" aria-hidden="true">
                  <span style={{ width: `${info.percent}%` }} />
                </div>
                <ul className="gazi-objective-list">
                  {info.mission.objectives.map((objective) => {
                    const done = isObjectiveDone(info.mission.id, objective.evidenceId);
                    return (
                      <li key={objective.id} className={done ? "is-done" : ""}>
                        <span className="gazi-objective-check" aria-hidden="true">
                          {done ? <CheckIcon width={13} height={13} /> : null}
                        </span>
                        {objective.label}
                      </li>
                    );
                  })}
                </ul>
                <footer className="gazi-mission-reward">
                  <TrophyIcon width={16} height={16} />
                  <span>
                    <strong>{info.mission.reward.name}</strong> · {info.mission.reward.description}
                  </span>
                  {previous && !previous.completed && !info.mission.final && (
                    <span className="gazi-tag gazi-tag--muted">Önceki bölüm sürüyor</span>
                  )}
                </footer>
              </li>
            );
          })}
        </ol>
      </div>
    </Modal>
  );
}
