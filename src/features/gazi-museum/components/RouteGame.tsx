"use client";

import { useState } from "react";

import { routeCorrectStopOrder, routeDocument, routeQuestions, routeStops } from "../data/quiz";
import type { QuizSubmitResult } from "../missions/progress";
import { CheckIcon } from "./Icons";
import { Modal, ModalHeader } from "./Modal";

interface RouteGameProps {
  routeSolved: boolean;
  routeWrong: number;
  onMistake: () => void;
  onAnswer: (questionId: string, optionId: string) => QuizSubmitResult;
  onClose: () => void;
}

type Phase = "map" | "q1" | "q2" | "done";

export function RouteGame({ routeSolved, routeWrong, onMistake, onAnswer, onClose }: RouteGameProps) {
  const [phase, setPhase] = useState<Phase>(routeSolved ? "done" : "map");
  const [clicked, setClicked] = useState<string[]>([]);
  const [mapMessage, setMapMessage] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<"correct" | "wrong" | "invalid" | null>(null);
  const [solvedQuestions, setSolvedQuestions] = useState<string[]>([]);

  const currentQuestion =
    phase === "q1" ? routeQuestions[0] : phase === "q2" ? routeQuestions[1] : null;

  const handleStopClick = (stopId: string) => {
    if (clicked.includes(stopId)) {
      return;
    }
    const expected = routeCorrectStopOrder[clicked.length];
    if (stopId !== expected) {
      onMistake();
      setMapMessage("Rota 1937'de Ankara'dan İstanbul'a doğru ilerler. Önce Ankara'ya dokun.");
      return;
    }
    const next = [...clicked, stopId];
    setClicked(next);
    setMapMessage(
      stopId === "ankara"
        ? "Ankara işaretlendi. Şimdi İstanbul'a dokun."
        : "Rota tamamlandı: Ankara → İstanbul.",
    );
    if (next.length === routeCorrectStopOrder.length) {
      setPhase("q1");
    }
  };

  const handleAnswer = () => {
    if (!currentQuestion || !selected) return;
    const result = onAnswer(currentQuestion.id, selected);
    setOutcome(result.outcome === "invalid" ? "invalid" : result.outcome);
    if (result.outcome === "correct") {
      setSolvedQuestions((current) => [...current, currentQuestion.id]);
      setSelected(null);
      setOutcome(null);
      if (phase === "q1") {
        setPhase("q2");
      } else {
        setPhase("done");
      }
    }
  };

  return (
    <Modal onClose={onClose} labelledBy="gazi-route-title" surfaceClassName="gazi-panel gazi-panel--wide">
      <ModalHeader
        eyebrow="Bölüm V · 1937: Koleksiyonun Yolculuğu"
        title="Ankara'dan İstanbul'a"
        titleId="gazi-route-title"
        onClose={onClose}
      />
      <div className="gazi-panel-body">
        {phase === "map" && (
          <>
            <p className="gazi-lead">
              Eserler 1937&apos;de Atatürk&apos;ün talimatıyla İstanbul&apos;a götürüldü. Haritada yolculuğu
              sırasıyla çiz: önce çıkış şehri, sonra varış şehri.
            </p>
            <div className="gazi-route-map">
              <svg viewBox="0 0 100 60" role="img" aria-label="Şematik 1937 yolculuk haritası">
                <defs>
                  <pattern id="gazi-grid" width="5" height="5" patternUnits="userSpaceOnUse">
                    <path d="M 5 0 L 0 0 0 5" fill="none" stroke="rgba(160,140,100,0.18)" strokeWidth="0.3" />
                  </pattern>
                </defs>
                <rect x="0" y="0" width="100" height="60" fill="#efe6d0" />
                <rect x="0" y="0" width="100" height="60" fill="url(#gazi-grid)" />
                <path
                  d="M 10,28 C 14,21 22,18 30,16 C 38,14 44,12 52,14 C 62,16 72,14 80,18 C 88,22 91,29 86,35 C 81,41 73,43 65,41 C 57,39 51,41 43,41 C 35,41 27,43 19,39 C 12,35 7,32 10,28 Z"
                  fill="#e2d5b6"
                  stroke="#a08a5c"
                  strokeWidth="0.6"
                />
                {clicked.length === 2 && (
                  <path
                    d={`M ${routeStops[0].x},${routeStops[0].y} Q 34,22 ${routeStops[1].x},${routeStops[1].y}`}
                    fill="none"
                    stroke="#8f5a2c"
                    strokeWidth="0.9"
                    strokeDasharray="2 1.4"
                  />
                )}
                {routeStops.map((stop) => {
                  const isClicked = clicked.includes(stop.id);
                  return (
                    <g
                      key={stop.id}
                      className="gazi-route-stop"
                      onClick={() => handleStopClick(stop.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          handleStopClick(stop.id);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-label={`${stop.label} şehrini işaretle`}
                    >
                      <circle
                        cx={stop.x}
                        cy={stop.y}
                        r="2.2"
                        fill={isClicked ? "#3f7d4f" : "#b8863b"}
                        stroke="#2c2216"
                        strokeWidth="0.4"
                      />
                      <text x={stop.x} y={stop.y - 3.4} textAnchor="middle" className="gazi-route-label">
                        {stop.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
              <p className="gazi-note">
                Şematik, ölçeksiz harita. {mapMessage ?? "Bir şehre dokun."}
              </p>
            </div>
            {routeWrong > 0 && (
              <p className="gazi-feedback is-wrong">{routeWrong} hatalı deneme</p>
            )}
          </>
        )}

        {(phase === "q1" || phase === "q2") && currentQuestion && (
          <>
            {phase === "q1" && (
              <article className="gazi-document-card">
                <header>
                  <span className="gazi-tag">Belge · 1937</span>
                  <h3>{routeDocument.title}</h3>
                </header>
                <p>{routeDocument.text}</p>
                <p className="gazi-note">{routeDocument.note}</p>
                <a href={routeDocument.sourceUrl} target="_blank" rel="noreferrer">
                  {routeDocument.sourceTitle}
                </a>
              </article>
            )}

            <fieldset className="gazi-quiz">
              <legend>{currentQuestion.prompt}</legend>
              {currentQuestion.options.map((option) => (
                <label
                  key={option.id}
                  className={`gazi-quiz-option ${selected === option.id ? "is-selected" : ""}`}
                >
                  <input
                    type="radio"
                    name={currentQuestion.id}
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
                {currentQuestion.wrongHint}
              </p>
            )}

            <div className="gazi-game-actions">
              <button
                type="button"
                className="gazi-primary-button"
                onClick={handleAnswer}
                disabled={!selected}
              >
                Yanıtla
              </button>
              <span className="gazi-game-meta">
                {solvedQuestions.length}/2 belge doğrulandı
              </span>
            </div>
          </>
        )}

        {phase === "done" && (
          <div className="gazi-success" role="status">
            <span className="gazi-success-icon">
              <CheckIcon width={26} height={26} />
            </span>
            <h3>Yolculuk belgelendi</h3>
            <p>
              1937&apos;de eserler Ankara&apos;dan İstanbul&apos;a götürüldü; Leopold Levy&apos;nin nezaretinde
              Dolmabahçe Sarayı Veliaht Dairesi&apos;ne yerleştirildi ve İstanbul Resim ve Heykel
              Müzesi&apos;nin çekirdeğinin önemli bir kısmını oluşturdu.
            </p>
            <p className="gazi-note">
              Bu, bugünkü Gazi koleksiyonunun tamamının İstanbul&apos;a götürüldüğü anlamına gelmez.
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
