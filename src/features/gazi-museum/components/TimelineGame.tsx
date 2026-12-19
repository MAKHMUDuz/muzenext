"use client";

import { useMemo, useState } from "react";

import { timelineGameEvents } from "../data/timeline";
import type { TimelineCheckResult } from "../missions/progress";
import { CheckIcon } from "./Icons";
import { Modal, ModalHeader } from "./Modal";

interface TimelineGameProps {
  solved: boolean;
  attempts: number;
  wrong: number;
  onCheck: (orderedIds: string[]) => TimelineCheckResult;
  onClose: () => void;
}

interface Feedback {
  correct: boolean;
  invalid?: boolean;
  mistakeCount: number;
}

export function TimelineGame({ solved, attempts, wrong, onCheck, onClose }: TimelineGameProps) {
  const initialOrder = useMemo(() => timelineGameEvents.map((event) => event.id), []);
  const [order, setOrder] = useState<string[]>(initialOrder);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [showYears, setShowYears] = useState(solved);

  const eventById = useMemo(
    () => new Map(timelineGameEvents.map((event) => [event.id, event])),
    [],
  );

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[index], next[target]] = [next[target], next[index]];
    setOrder(next);
    setFeedback(null);
  };

  const handleCheck = () => {
    const result = onCheck(order);
    setFeedback({
      correct: result.correct,
      invalid: result.invalid,
      mistakeCount: result.mistakeCount,
    });
    if (!result.correct) {
      setShowYears(true);
    }
  };

  const complete = solved || feedback?.correct;

  return (
    <Modal onClose={onClose} labelledBy="gazi-timeline-game-title" surfaceClassName="gazi-panel">
      <ModalHeader
        eyebrow="Bölüm II · Cumhuriyet'in Öğretmenleri"
        title="Tarih Taşını Sırala"
        titleId="gazi-timeline-game-title"
        onClose={onClose}
      />
      <div className="gazi-panel-body">
        <p className="gazi-lead">
          Beş olayı en eskiden en yeniye doğru sırala. Kuruluş, temel atma ve eğitimin başlangıcı
          birbirine karışmamalı.
        </p>

        {!complete ? (
          <>
            <ol className="gazi-order-list" aria-label="Sıralanacak olaylar">
              {order.map((id, index) => {
                const event = eventById.get(id);
                if (!event) return null;
                return (
                  <li key={id} className="gazi-order-item">
                    <span className="gazi-order-index">{index + 1}</span>
                    <div className="gazi-order-text">
                      <strong>{event.orderingPrompt ?? event.title}</strong>
                      <small>
                        {showYears ? event.year : "Yıl gizli · sıralamaya göre tahmin et"}
                      </small>
                    </div>
                    <div className="gazi-order-buttons">
                      <button
                        type="button"
                        onClick={() => move(index, -1)}
                        disabled={index === 0}
                        aria-label="Yukarı taşı"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => move(index, 1)}
                        disabled={index === order.length - 1}
                        aria-label="Aşağı taşı"
                      >
                        ↓
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>

            {feedback && !feedback.correct && (
              <p className="gazi-feedback is-wrong" role="status">
                {feedback.invalid
                  ? "Sıralama geçersiz; her olay tam bir kez yer almalı."
                  : `${feedback.mistakeCount} olay yanlış konumda. Yıllar açıldı; yeniden dene.`}
              </p>
            )}

            <div className="gazi-game-actions">
              <button type="button" className="gazi-primary-button" onClick={handleCheck}>
                Sıralamayı Kontrol Et
              </button>
              <span className="gazi-game-meta">
                {attempts} deneme · {wrong} hatalı
              </span>
            </div>
          </>
        ) : (
          <div className="gazi-success" role="status">
            <span className="gazi-success-icon">
              <CheckIcon width={26} height={26} />
            </span>
            <h3>Doğru sıralama!</h3>
            <p>
              1926 kuruluş → 8 Ağustos 1927 temel atma → 1930 eğitimin başlangıcı → 1932 Resim-İş
              Bölümü → 1937 İstanbul yolculuğu.
            </p>
            <p className="gazi-note">Üç tarihî belge kanıt defterine eklendi.</p>
            <button type="button" className="gazi-primary-button" onClick={onClose}>
              Devam Et
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
