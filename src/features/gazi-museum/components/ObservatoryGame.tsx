"use client";

import { useState } from "react";

import { observatoryQuestion } from "../data/quiz";
import type { QuizSubmitResult } from "../missions/progress";
import { CheckIcon } from "./Icons";
import { Modal, ModalHeader } from "./Modal";

interface ObservatoryGameProps {
  solved: boolean;
  wrong: number;
  onAnswer: (optionId: string) => QuizSubmitResult;
  onLookUp: () => void;
  onClose: () => void;
}

export function ObservatoryGame({ solved, wrong, onAnswer, onLookUp, onClose }: ObservatoryGameProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<"correct" | "wrong" | "invalid" | null>(null);

  const handleSubmit = () => {
    if (!selected) return;
    const result = onAnswer(selected);
    setOutcome(result.outcome === "invalid" ? "invalid" : result.outcome);
  };

  const complete = solved || outcome === "correct";

  return (
    <Modal onClose={onClose} labelledBy="gazi-observatory-title" surfaceClassName="gazi-panel">
      <ModalHeader
        eyebrow="Bölüm III · Gözlemevinin Sırrı"
        title="Kubbeli Altıncı Kat"
        titleId="gazi-observatory-title"
        onClose={onClose}
      />
      <div className="gazi-panel-body">
        <div className="gazi-observatory-visual" aria-hidden="true">
          <div className="gazi-dome" />
          <div className="gazi-dome-base" />
          <span className="gazi-dome-label">Gözlemevi · 6. kat</span>
        </div>

        <p className="gazi-lead">
          Girişin üzerindeki orta bölümde gözlemevi olarak düşünülen altıncı kat, küçük bir kubbeyle
          örtülüdür.
        </p>

        <button type="button" className="gazi-secondary-button" onClick={onLookUp}>
          Kubbeye Bak (kamera yukarı)
        </button>

        {!complete ? (
          <>
            <fieldset className="gazi-quiz">
              <legend>{observatoryQuestion.prompt}</legend>
              {observatoryQuestion.options.map((option) => (
                <label
                  key={option.id}
                  className={`gazi-quiz-option ${selected === option.id ? "is-selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="observatory"
                    value={option.id}
                    checked={selected === option.id}
                    onChange={() => {
                      setSelected(option.id);
                      setOutcome(null);
                    }}
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </fieldset>

            {outcome === "wrong" && (
              <p className="gazi-feedback is-wrong" role="status">
                {observatoryQuestion.wrongHint} ({wrong} hatalı deneme)
              </p>
            )}
            {outcome === "invalid" && (
              <p className="gazi-feedback is-wrong" role="status">
                Bir seçenek işaretle.
              </p>
            )}

            <div className="gazi-game-actions">
              <button
                type="button"
                className="gazi-primary-button"
                onClick={handleSubmit}
                disabled={!selected}
              >
                Yanıtla
              </button>
            </div>
          </>
        ) : (
          <div className="gazi-success" role="status">
            <span className="gazi-success-icon">
              <CheckIcon width={26} height={26} />
            </span>
            <h3>Doğru</h3>
            <p>{observatoryQuestion.explanation}</p>
            <p className="gazi-note">
              Gözlemevi görsel bir simge olarak kaldı; resmî kaynak kullanılmadığını açıkça
              belirtir. Bu oyunda donanımı hakkında uydurma bilgi verilmez.
            </p>
            <button type="button" className="gazi-primary-button" onClick={onClose}>
              Devam Et
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
