"use client";

import Image from "next/image";
import { useState } from "react";

import type { SubmitAnswerResult } from "../lib/progress";
import type { ExhibitDefinition, StationStatus } from "../types";
import { BadgeIcon, CheckIcon, CloseIcon, MagnifierIcon } from "./Icons";
import { Modal } from "./Modal";

interface InspectPanelProps {
  exhibit: ExhibitDefinition;
  status: StationStatus;
  clueCollected: boolean;
  attemptCount: number;
  allSolved: boolean;
  onCollectClue: () => void;
  onSubmitAnswer: (optionId: string) => SubmitAnswerResult;
  onClose: () => void;
  onOpenReport: () => void;
}

export function InspectPanel({
  exhibit,
  status,
  clueCollected,
  attemptCount,
  allSolved,
  onCollectClue,
  onSubmitAnswer,
  onClose,
  onOpenReport,
}: InspectPanelProps) {
  const solved = status === "solved";
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(
    solved ? exhibit.question.correctOptionId : null,
  );
  const [feedback, setFeedback] = useState<
    { type: "incorrect"; text: string; attempts: number } | null
  >(null);

  const handleSubmit = () => {
    if (!selectedOptionId || solved) {
      return;
    }
    const result = onSubmitAnswer(selectedOptionId);
    if (result.outcome === "incorrect") {
      const attempts = result.progress.attempts[exhibit.id]?.attempts ?? attemptCount + 1;
      setFeedback({
        type: "incorrect",
        text: exhibit.question.wrongHint,
        attempts,
      });
      setSelectedOptionId(null);
    } else if (result.outcome === "correct") {
      setFeedback(null);
    }
  };

  return (
    <Modal
      onClose={onClose}
      labelledBy="inspect-panel-title"
      layerClassName="detective-layer-center"
      surfaceClassName="detective-inspect-surface"
    >
      <button
        type="button"
        className="detective-icon-button detective-inspect-close"
        onClick={onClose}
        aria-label="İncelemeyi kapat"
      >
        <CloseIcon />
      </button>

      <div className="detective-inspect-visual">
        <div className="detective-inspect-visual-inner">
          <span className="detective-inspect-stamp">{exhibit.caseNumber}</span>
          <div
            className="detective-inspect-frame"
            style={{ aspectRatio: String(exhibit.aspect) }}
          >
            <Image
              src={exhibit.image}
              alt={exhibit.imageAlt}
              fill
              sizes="(max-width: 900px) 80vw, 400px"
              loading="eager"
              className="detective-inspect-img"
            />
            {solved && (
              <span className="detective-solved-stamp" aria-hidden="true">
                ÇÖZÜLDÜ
              </span>
            )}
          </div>
          <p className="detective-inspect-visual-note">
            {solved
              ? "Künye restore edildi."
              : "Eseri dikkatle incele; ayrıntılar dönemini ele verecek."}
          </p>
        </div>
      </div>

      <div className="detective-inspect-content">
        <header className="detective-inspect-head">
          <p className="detective-eyebrow">
            Eser İncelemesi · {exhibit.caseNumber}
          </p>
          <h2 id="inspect-panel-title" className="detective-inspect-title">
            {exhibit.title}
          </h2>
          <p className="detective-inspect-byline">
            {exhibit.artist} <span aria-hidden="true">·</span> {exhibit.year}
          </p>
          <span className={`detective-status-chip detective-status-chip--${status}`}>
            {status === "solved" ? (
              <>
                <CheckIcon width={15} height={15} /> Çözüldü
              </>
            ) : status === "investigated" ? (
              "Kanıt toplandı · Çıkarım bekliyor"
            ) : (
              "İnceleniyor"
            )}
          </span>
        </header>

        <p className="detective-inspect-summary">{exhibit.caseSummary}</p>

        <dl className="detective-meta-grid">
          <div>
            <dt>Sanatçı</dt>
            <dd>{exhibit.artist}</dd>
          </div>
          <div>
            <dt>Yıl</dt>
            <dd>{exhibit.year}</dd>
          </div>
          <div>
            <dt>Teknik</dt>
            <dd>{exhibit.technique}</dd>
          </div>
          <div>
            <dt>Bulunduğu yer</dt>
            <dd>{exhibit.location}</dd>
          </div>
          <div className="detective-meta-wide">
            <dt>Dönem / Akım</dt>
            <dd className={solved ? "is-revealed" : "is-hidden-value"}>
              {solved ? `${exhibit.eraLabel} — ${exhibit.eraYears}` : "??? · Künye kayıp"}
            </dd>
          </div>
        </dl>

        <section className="detective-section" aria-labelledby="observations-heading">
          <div className="detective-section-head">
            <h3 id="observations-heading">Gözlem Notları</h3>
            <span className="detective-section-count">
              {exhibit.observations.length} bulgu
            </span>
          </div>
          <ol className="detective-observation-list">
            {exhibit.observations.map((observation) => (
              <li key={observation.id}>{observation.text}</li>
            ))}
          </ol>
        </section>

        <section className="detective-section" aria-labelledby="clue-heading">
          <div className="detective-section-head">
            <h3 id="clue-heading">Kanıt</h3>
          </div>
          {clueCollected ? (
            <div className="detective-clue-card">
              <span className="detective-clue-label">
                <CheckIcon width={15} height={15} /> Deftere eklendi
              </span>
              <h4>{exhibit.clue.title}</h4>
              <p>{exhibit.clue.summary}</p>
              <blockquote>{exhibit.clue.notebookNote}</blockquote>
            </div>
          ) : (
            <div className="detective-clue-empty">
              <p>
                Gözlemlerini dedektif defterine kaydet. Kaydettiğin kanıt, çıkarım
                aşamasında sana yol gösterecek.
              </p>
              <button
                type="button"
                className="detective-secondary-button"
                onClick={onCollectClue}
              >
                <MagnifierIcon width={18} height={18} />
                Kanıtı Defterine Ekle
              </button>
            </div>
          )}
        </section>

        {clueCollected && (
          <section className="detective-section" aria-labelledby="deduction-heading">
            <div className="detective-section-head">
              <h3 id="deduction-heading">Çıkarım</h3>
              <span className="detective-section-count">
                {solved ? "Tamamlandı" : `Deneme: ${attemptCount}`}
              </span>
            </div>
            <p className="detective-question-prompt">{exhibit.question.prompt}</p>

            <div
              className="detective-options"
              role="radiogroup"
              aria-labelledby="deduction-heading"
            >
              {exhibit.question.options.map((option) => {
                const selected = selectedOptionId === option.id;
                const isCorrectOption = option.id === exhibit.question.correctOptionId;
                const showAsCorrect = solved && isCorrectOption;
                return (
                  <label
                    key={option.id}
                    className={[
                      "detective-option",
                      selected ? "is-selected" : "",
                      showAsCorrect ? "is-correct" : "",
                      solved && !isCorrectOption ? "is-dimmed" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <input
                      type="radio"
                      name={`answer-${exhibit.id}`}
                      value={option.id}
                      checked={selected}
                      disabled={solved}
                      onChange={() => {
                        setSelectedOptionId(option.id);
                        if (feedback) {
                          setFeedback(null);
                        }
                      }}
                      className="detective-option-input"
                    />
                    <span className="detective-option-letter" aria-hidden="true">
                      {option.id.toLocaleUpperCase("tr-TR")}
                    </span>
                    <span className="detective-option-text">{option.label}</span>
                  </label>
                );
              })}
            </div>

            {feedback?.type === "incorrect" && (
              <div className="detective-feedback detective-feedback--wrong" role="alert">
                <strong>Yanlış iz ({feedback.attempts}. deneme)</strong>
                <p>{feedback.text}</p>
              </div>
            )}

            {!solved && (
              <button
                type="button"
                className="detective-primary-button detective-primary-button--compact"
                onClick={handleSubmit}
                disabled={!selectedOptionId}
              >
                Cevabı Kontrol Et
              </button>
            )}

            {solved && (
              <div className="detective-feedback detective-feedback--success" role="status">
                <strong>
                  <CheckIcon width={18} height={18} /> Doğru çıkarım!
                </strong>
                <p>{exhibit.question.explanation}</p>
                <div className="detective-badge-earned">
                  <BadgeIcon width={20} height={20} />
                  <span>
                    <strong>{exhibit.badge.name}</strong>
                    <small>{exhibit.badge.description}</small>
                  </span>
                </div>
              </div>
            )}
          </section>
        )}

        <footer className="detective-inspect-footer">
          <button
            type="button"
            className="detective-ghost-button"
            onClick={onClose}
          >
            Galeriye Dön
          </button>
          {solved && allSolved && (
            <button
              type="button"
              className="detective-primary-button detective-primary-button--compact"
              onClick={onOpenReport}
            >
              Vaka Raporunu Gör
            </button>
          )}
        </footer>
      </div>
    </Modal>
  );
}
