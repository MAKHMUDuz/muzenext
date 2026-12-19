"use client";

import Image from "next/image";

import { caseExhibits } from "../data/case";
import {
  getExhibitStatus,
  getExhibitStatusLabel,
  getProgressStats,
} from "../lib/progress";
import type { ProgressState } from "../types";
import { BadgeIcon, CheckIcon, CloseIcon, LockIcon } from "./Icons";
import { Modal } from "./Modal";

interface NotebookPanelProps {
  progress: ProgressState;
  onClose: () => void;
}

export function NotebookPanel({ progress, onClose }: NotebookPanelProps) {
  const stats = getProgressStats(progress);

  return (
    <Modal
      onClose={onClose}
      labelledBy="notebook-title"
      layerClassName="detective-layer-drawer"
      surfaceClassName="detective-drawer-surface"
    >
      <header className="detective-drawer-head">
        <div>
          <p className="detective-eyebrow">Dedektif Defteri</p>
          <h2 id="notebook-title">Vaka Notları</h2>
        </div>
        <button
          type="button"
          className="detective-icon-button"
          onClick={onClose}
          aria-label="Defteri kapat"
        >
          <CloseIcon />
        </button>
      </header>

      <div className="detective-drawer-body">
        <div className="detective-progress-block detective-progress-block--drawer">
          <div
            className="detective-progress-track"
            role="progressbar"
            aria-label="Vaka ilerlemesi"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={stats.completionPercent}
          >
            <span style={{ width: `${stats.completionPercent}%` }} />
          </div>
          <div className="detective-progress-labels">
            <span>
              Kanıt: {stats.clueCount}/{stats.totalExhibits}
            </span>
            <span>
              Çözüm: {stats.solvedCount}/{stats.totalExhibits}
            </span>
          </div>
        </div>

        <ol className="detective-notebook-list">
          {caseExhibits.map((exhibit) => {
            const status = getExhibitStatus(progress, exhibit.id);
            const clueCollected = progress.collectedClueIds.includes(exhibit.clue.id);
            return (
              <li key={exhibit.id} className={`detective-notebook-item is-${status}`}>
                <div className="detective-notebook-item-head">
                  <div className="detective-notebook-thumb">
                    <Image
                      src={exhibit.image}
                      alt={exhibit.imageAlt}
                      fill
                      sizes="72px"
                      className="detective-notebook-img"
                    />
                  </div>
                  <div className="detective-notebook-item-title">
                    <p className="detective-eyebrow">
                      {exhibit.caseNumber} · {exhibit.eraLabel}
                    </p>
                    <h3>{exhibit.title}</h3>
                    <p className="detective-notebook-item-meta">
                      {exhibit.artist} · {exhibit.year}
                    </p>
                  </div>
                  <span
                    className={`detective-status-chip detective-status-chip--${status}`}
                  >
                    {status === "solved" ? (
                      <>
                        <CheckIcon width={14} height={14} />
                        {getExhibitStatusLabel(status)}
                      </>
                    ) : status === "investigated" ? (
                      getExhibitStatusLabel(status)
                    ) : (
                      <>
                        <LockIcon width={13} height={13} />
                        {getExhibitStatusLabel(status)}
                      </>
                    )}
                  </span>
                </div>

                {clueCollected ? (
                  <div className="detective-notebook-clue">
                    <p className="detective-notebook-clue-label">
                      Kanıt · {exhibit.clue.title}
                    </p>
                    <p>{exhibit.clue.summary}</p>
                    <blockquote>{exhibit.clue.notebookNote}</blockquote>
                  </div>
                ) : (
                  <p className="detective-notebook-empty">
                    Bu eserin kanıtı henüz defterde yok. Galeride eserin önüne yürüyüp
                    gözlemlerini incele.
                  </p>
                )}

                {status === "solved" && (
                  <div className="detective-notebook-badge">
                    <BadgeIcon width={18} height={18} />
                    <span>
                      <strong>{exhibit.badge.name}</strong> kazanıldı
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        <p className="detective-drawer-footnote">
          Defterin tarayıcına otomatik kaydedilir. Çıkarım yapmak için galeride eserin
          önündeki altın halkaya yaklaş ve <kbd>E</kbd> tuşuna bas.
        </p>
      </div>
    </Modal>
  );
}
