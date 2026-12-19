"use client";

import type { ActivePanel, ProgressStats } from "../types";
import {
  ArchiveIcon,
  BookIcon,
  ControlsIcon,
  EvidenceIcon,
  SettingsIcon,
  TimelineIcon,
  TrophyIcon,
} from "./Icons";
import { Modal, ModalHeader } from "./Modal";

interface MenuPanelProps {
  stats: ProgressStats;
  onOpenPanel: (panel: ActivePanel) => void;
  onReturnToTitle: () => void;
  onClose: () => void;
}

const ITEMS: { panel: ActivePanel; label: string; icon: typeof TimelineIcon }[] = [
  { panel: { type: "chapter" }, label: "Bölüm Arşiv Defteri", icon: TimelineIcon },
  { panel: { type: "archive" }, label: "Eser Arşivi", icon: ArchiveIcon },
  { panel: { type: "controls" }, label: "Kontroller", icon: ControlsIcon },
  { panel: { type: "settings" }, label: "Ayarlar", icon: SettingsIcon },
];

export function MenuPanel({ stats, onOpenPanel, onReturnToTitle, onClose }: MenuPanelProps) {
  return (
    <Modal onClose={onClose} labelledBy="gazi-menu-title" surfaceClassName="gazi-panel gazi-panel--menu">
      <ModalHeader
        eyebrow="Ana Menü"
        title="Taşların Hafızası"
        titleId="gazi-menu-title"
        onClose={onClose}
        closeLabel="Menüyü kapat"
      />
      <div className="gazi-panel-body">
        <div className="gazi-menu-summary">
          <span>
            <TrophyIcon width={16} height={16} /> %{stats.percent} tamamlandı
          </span>
          <span>
            <EvidenceIcon width={16} height={16} /> {stats.evidenceCount}/{stats.totalEvidence} kanıt
          </span>
          <span>
            <ArchiveIcon width={16} height={16} /> {stats.inspectedArtworks}/{stats.totalArtworks} eser
          </span>
        </div>
        <nav className="gazi-menu-grid" aria-label="Menü">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                className="gazi-menu-row"
                onClick={() => onOpenPanel(item.panel)}
              >
                <Icon width={18} height={18} />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="gazi-menu-footer">
          <button type="button" className="gazi-primary-button" onClick={onClose}>
            <BookIcon width={17} height={17} /> Müzeye Dön
          </button>
          <button type="button" className="gazi-ghost-button" onClick={onReturnToTitle}>
            Ana Ekrana Dön
          </button>
        </div>
        <p className="gazi-note">
          İlerlemen tarayıcında saklanır. Esc yalnızca en üstteki paneli kapatır; hiç panel açık
          değilken Esc bu menüyü açar.
        </p>
      </div>
    </Modal>
  );
}
