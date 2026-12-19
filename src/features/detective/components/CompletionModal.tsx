"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { caseExhibits } from "../data/case";
import { getProgressStats, getRank } from "../lib/progress";
import type { ProgressState } from "../types";
import { BadgeIcon, CheckIcon, CloseIcon } from "./Icons";
import { Modal } from "./Modal";

interface CompletionModalProps {
  progress: ProgressState;
  onClose: () => void;
  onRestart: () => void;
}

export function CompletionModal({
  progress,
  onClose,
  onRestart,
}: CompletionModalProps) {
  const rank = getRank(progress);
  const stats = getProgressStats(progress);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const solvedExhibits = caseExhibits.filter((exhibit) =>
    progress.solvedExhibitIds.includes(exhibit.id),
  );

  if (!rank) {
    return null;
  }

  const completedDate = progress.completedAt
    ? new Intl.DateTimeFormat("tr-TR", { dateStyle: "long" }).format(
        new Date(progress.completedAt),
      )
    : null;
  const accuracyPercent = Math.round(stats.accuracy * 100);

  return (
    <Modal
      onClose={onClose}
      labelledBy="report-title"
      layerClassName="detective-layer-center"
      surfaceClassName="detective-report-surface"
    >
      <button
        type="button"
        className="detective-icon-button detective-report-close"
        onClick={onClose}
        aria-label="Vaka raporunu kapat"
      >
        <CloseIcon />
      </button>

      <div className="detective-report-confetti" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      <header className="detective-report-head">
        <p className="detective-eyebrow">Vaka Raporu · 100-01</p>
        <p className="detective-report-solved">
          <CheckIcon width={18} height={18} /> Vaka Çözüldü
        </p>
        <h2 id="report-title">Kayıp Künyeler Restore Edildi</h2>
        <div className="detective-rank">
          <div className="detective-rank-stars" aria-hidden="true">
            {[1, 2, 3].map((level) => (
              <span
                key={level}
                className={level <= rank.level ? "is-earned" : ""}
              >
                ◆
              </span>
            ))}
          </div>
          <strong>{rank.title}</strong>
          <p>{rank.description}</p>
        </div>
      </header>

      <dl className="detective-report-stats">
        <div>
          <dt>Çözülen eser</dt>
          <dd>
            {stats.solvedCount}/{stats.totalExhibits}
          </dd>
        </div>
        <div>
          <dt>Toplanan kanıt</dt>
          <dd>
            {stats.clueCount}/{stats.totalExhibits}
          </dd>
        </div>
        <div>
          <dt>Toplam deneme</dt>
          <dd>{stats.totalAttempts}</dd>
        </div>
        <div>
          <dt>İsabet</dt>
          <dd>{accuracyPercent}%</dd>
        </div>
      </dl>

      <section className="detective-report-section" aria-labelledby="report-badges-title">
        <h3 id="report-badges-title">Kazanılan Rozetler</h3>
        <ul className="detective-report-badges">
          {solvedExhibits.map((exhibit) => (
            <li key={exhibit.id}>
              <div className="detective-report-thumb">
                <Image
                  src={exhibit.image}
                  alt={exhibit.imageAlt}
                  fill
                  sizes="64px"
                  className="detective-report-img"
                />
              </div>
              <div>
                <strong>
                  {exhibit.badge.name}
                  <span> · {exhibit.title}</span>
                </strong>
                <p>{exhibit.badge.description}</p>
                <small>
                  {exhibit.eraLabel} · {exhibit.artist}, {exhibit.year}
                </small>
              </div>
              <BadgeIcon width={20} height={20} />
            </li>
          ))}
        </ul>
      </section>

      {confirmRestart ? (
        <div className="detective-confirm-box detective-confirm-box--report" role="alertdialog" aria-label="Yeni vaka onayı">
          <p>Yeni vaka için tüm kanıtlar ve rozetler sıfırlanacak. Emin misin?</p>
          <div className="detective-confirm-actions">
            <button
              type="button"
              className="detective-danger-button"
              onClick={onRestart}
            >
              Evet, Yeni Vaka Başlat
            </button>
            <button
              type="button"
              className="detective-ghost-button"
              onClick={() => setConfirmRestart(false)}
            >
              Vazgeç
            </button>
          </div>
        </div>
      ) : null}

      <footer className="detective-report-footer">
        <div className="detective-report-actions">
          <button
            type="button"
            className="detective-primary-button detective-primary-button--compact"
            onClick={onClose}
          >
            Galeride Kal
          </button>
          <button
            type="button"
            className="detective-secondary-button"
            onClick={() => setConfirmRestart(true)}
            disabled={confirmRestart}
          >
            Yeni Vaka Başlat
          </button>
          <Link href="/klasik" className="detective-ghost-button">
            2B Klasik Müze
          </Link>
        </div>
        <p className="detective-report-certificate">
          Gazi Üniversitesi 100. Yıl · Sanat Tarihi Dedektifleri
          {completedDate ? ` · ${completedDate}` : ""}
        </p>
      </footer>
    </Modal>
  );
}
