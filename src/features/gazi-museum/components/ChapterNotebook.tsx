"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

import { CHAPTER_SUMMARY, EPISODE_STOPS } from "../data/episode";
import { ArchiveIcon, BookIcon, CheckIcon, LockIcon, TrophyIcon } from "./Icons";
import { Modal, ModalHeader } from "./Modal";

interface ChapterNotebookProps {
  reducedMotion: boolean;
  onClose: () => void;
  onOpenArchive: () => void;
}

/**
 * Chapter-end archive notebook shown when the fourth evidence is collected.
 * It turns the four episode evidence items into a timeline, shows the reward
 * and a locked placeholder card for the unproduced second chapter.
 */
export function ChapterNotebook({ reducedMotion, onClose, onOpenArchive }: ChapterNotebookProps) {
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = bodyRef.current;
    if (!root || reducedMotion) {
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".gazi-chapter-reveal",
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: "power2.out",
          stagger: 0.09,
          delay: 0.05,
        },
      );
      gsap.fromTo(
        ".gazi-chapter-timeline li",
        { opacity: 0, x: -12 },
        {
          opacity: 1,
          x: 0,
          duration: 0.42,
          ease: "power2.out",
          stagger: 0.12,
          delay: 0.2,
        },
      );
    }, root);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <Modal
      onClose={onClose}
      labelledBy="gazi-chapter-title"
      surfaceClassName="gazi-panel gazi-panel--chapter"
    >
      <ModalHeader
        eyebrow="BÖLÜM 1 SONU · ARŞİV DEFTERİ"
        title={CHAPTER_SUMMARY.title}
        titleId="gazi-chapter-title"
        onClose={onClose}
        closeLabel="Arşiv defterini kapat"
      />
      <div ref={bodyRef} className="gazi-panel-body gazi-chapter">
        <p className="gazi-chapter-lead gazi-chapter-reveal">{CHAPTER_SUMMARY.text}</p>

        <section className="gazi-chapter-section gazi-chapter-reveal" aria-label="Kanıt zaman çizelgesi">
          <h3>Dört Kanıtın Zaman Çizelgesi</h3>
          <ol className="gazi-chapter-timeline">
            {EPISODE_STOPS.map((stop) => (
              <li key={stop.id}>
                <span className="gazi-chapter-node" aria-hidden="true">
                  <CheckIcon width={14} height={14} />
                </span>
                <div className="gazi-chapter-item">
                  <span className="gazi-chapter-evidence">{stop.evidenceLabel}</span>
                  <strong>{stop.title}</strong>
                  <small>{stop.year}</small>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="gazi-chapter-reward gazi-chapter-reveal" role="status">
          <TrophyIcon width={22} height={22} />
          <span>{CHAPTER_SUMMARY.reward}</span>
        </div>

        <div className="gazi-chapter-notes gazi-chapter-reveal">
          <p>
            <strong>Tarihî ayrım:</strong> {CHAPTER_SUMMARY.distinctionNote}
          </p>
          <p>
            <strong>Kaynaklar:</strong> {CHAPTER_SUMMARY.sourceNote}
          </p>
        </div>

        <div className="gazi-chapter-locked gazi-chapter-reveal" aria-label="Sonraki bölüm">
          <span className="gazi-chapter-lock-icon" aria-hidden="true">
            <LockIcon width={18} height={18} />
          </span>
          <div>
            <p className="gazi-eyebrow">{CHAPTER_SUMMARY.nextChapterLabel}</p>
            <strong>{CHAPTER_SUMMARY.nextChapterTitle}</strong>
            <p>{CHAPTER_SUMMARY.nextChapterText}</p>
          </div>
        </div>

        <div className="gazi-chapter-actions gazi-chapter-reveal">
          <button type="button" className="gazi-primary-button" onClick={onClose}>
            <BookIcon width={17} height={17} /> Müzeye Dön
          </button>
          <button type="button" className="gazi-secondary-button" onClick={onOpenArchive}>
            <ArchiveIcon width={17} height={17} /> Eser Arşivini Aç
          </button>
        </div>
      </div>
    </Modal>
  );
}
