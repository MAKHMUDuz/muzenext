"use client";

import { useState } from "react";

import type { MissionProgressInfo, ProgressStats, RankInfo } from "../types";
import { sources } from "../data/sources";
import { CheckIcon, LockIcon, TrophyIcon } from "./Icons";
import { Modal, ModalHeader } from "./Modal";

interface FinaleScreenProps {
  missionInfos: MissionProgressInfo[];
  stats: ProgressStats;
  rank: RankInfo;
  onFinalize: () => { ok: boolean; missingMissionIds: string[] };
  onClose: () => void;
}

export function FinaleScreen({ missionInfos, stats, rank, onFinalize, onClose }: FinaleScreenProps) {
  const [missing, setMissing] = useState<string[] | null>(null);
  const [done, setDone] = useState(stats.allMissionsComplete);
  const missingMissions = missionInfos.filter((info) => !info.completed && !info.mission.final);

  const handleFinalize = () => {
    const result = onFinalize();
    if (!result.ok) {
      setMissing(result.missingMissionIds);
      return;
    }
    setMissing(null);
    setDone(true);
  };

  if (done) {
    return (
      <Modal onClose={onClose} labelledBy="gazi-finale-title" surfaceClassName="gazi-panel gazi-panel--finale">
        <ModalHeader
          eyebrow="Final · Yüz Yıllık Miras"
          title="Dijital Arşiv Defteri"
          titleId="gazi-finale-title"
          onClose={onClose}
        />
        <div className="gazi-panel-body gazi-finale-body">
          <div className="gazi-finale-seal" aria-hidden="true">
            <TrophyIcon width={34} height={34} />
          </div>
          <p className="gazi-finale-rank">{rank.title}</p>
          <p className="gazi-lead">{rank.description}</p>

          <dl className="gazi-finale-stats">
            <div>
              <dt>Belge</dt>
              <dd>
                {stats.evidenceCount}/{stats.totalEvidence}
              </dd>
            </div>
            <div>
              <dt>Bölüm</dt>
              <dd>
                {stats.completedMissions}/{stats.totalMissions}
              </dd>
            </div>
            <div>
              <dt>Eser</dt>
              <dd>
                {stats.inspectedArtworks}/{stats.totalArtworks}
              </dd>
            </div>
            <div>
              <dt>Hatalı deneme</dt>
              <dd>{stats.wrongAttempts}</dd>
            </div>
          </dl>

          <ol className="gazi-finale-badges">
            {missionInfos.map((info) => (
              <li key={info.mission.id} className={info.completed ? "is-done" : ""}>
                {info.completed ? <CheckIcon width={15} height={15} /> : <LockIcon width={15} height={15} />}
                <span>{info.mission.reward.name}</span>
              </li>
            ))}
          </ol>

          <section className="gazi-finale-archive">
            <h3>1926 → 2026</h3>
            <p>
              Kurum 1926&apos;da Atatürk&apos;ün talimatıyla Konya&apos;da açıldı; tarihî
              Rektörlük binasının temeli 8 Ağustos 1927&apos;de atıldı, eğitim 1930&apos;da
              başladı. Sanat eğitimi 1932&apos;de, müzecilik fikri 1934&apos;te kurumsallaştı;
              1937&apos;de eserler İstanbul&apos;a götürüldü. Müze 1989–1990&apos;da bugünkü yerine
              taşındı ve 25 Kasım 2021&apos;de yeniden açıldı. 2026, üniversitenin yüzüncü yılıdır.
            </p>
          </section>

          <section className="gazi-finale-sources">
            <h3>Arşivin Kaynakları</h3>
            <ul>
              {sources.map((source) => (
                <li key={source.id}>
                  <a href={source.url} target="_blank" rel="noreferrer">
                    {source.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <p className="gazi-note">
            Bu defter tarayıcında saklanır (localStorage). Koleksiyon görselleri Gazi Üniversitesi
            Resim ve Heykel Müzesi&apos;ne aittir; yayın öncesi izin gereklidir.
          </p>

          <button type="button" className="gazi-primary-button" onClick={onClose}>
            Müzeye Dön
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal onClose={onClose} labelledBy="gazi-finale-title" surfaceClassName="gazi-panel">
      <ModalHeader
        eyebrow="Final · Yüz Yıllık Miras"
        title="Dijital Arşiv Defteri"
        titleId="gazi-finale-title"
        onClose={onClose}
      />
      <div className="gazi-panel-body">
        <p className="gazi-lead">
          Arşiv masası, topladığın belgeleri yüz yıllık bir defterde birleştirir. Defteri açmadan
          önce yedi bölümün tamamlanması gerekir.
        </p>

        <ul className="gazi-finale-checklist">
          {missionInfos
            .filter((info) => !info.mission.final)
            .map((info) => (
              <li key={info.mission.id} className={info.completed ? "is-done" : ""}>
                {info.completed ? <CheckIcon width={15} height={15} /> : <LockIcon width={15} height={15} />}
                <span>
                  {info.mission.chapter} · {info.mission.title}
                </span>
                <small>
                  {info.collected}/{info.total}
                </small>
              </li>
            ))}
        </ul>

        {missingMissions.length > 0 && (
          <p className="gazi-feedback is-wrong" role="status">
            Eksik bölümler: {missingMissions.map((info) => info.mission.title).join(", ")}.
            {missing && " Defteri şimdilik açamazsın; eksik belgeleri tamamla."}
          </p>
        )}

        <div className="gazi-game-actions">
          <button
            type="button"
            className="gazi-primary-button"
            onClick={handleFinalize}
            disabled={missingMissions.length > 0}
          >
            Arşiv Defterini Tamamla
          </button>
        </div>
      </div>
    </Modal>
  );
}
