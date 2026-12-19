"use client";

import Image from "next/image";

import { collection } from "../data/collection";
import { Modal, ModalHeader } from "./Modal";

interface ArchivePanelProps {
  inspectedArtworkIds: string[];
  onOpenArtwork: (artworkId: string) => void;
  onClose: () => void;
}

export function ArchivePanel({ inspectedArtworkIds, onOpenArtwork, onClose }: ArchivePanelProps) {
  const inspected = new Set(inspectedArtworkIds);
  return (
    <Modal onClose={onClose} labelledBy="gazi-archive-title" surfaceClassName="gazi-panel gazi-panel--wide">
      <ModalHeader
        eyebrow="Eser Arşivi"
        title="Gazi Koleksiyonundan Eserler"
        titleId="gazi-archive-title"
        onClose={onClose}
      />
      <div className="gazi-panel-body">
        <p className="gazi-lead">
          Bu arşiv yalnızca Gazi Üniversitesi Resim ve Heykel Müzesi koleksiyonundaki eserleri
          içerir. Bir esere dokunarak künyesini ve gözlem notunu açabilirsin.
        </p>
        <ul className="gazi-archive-grid">
          {collection.map((artwork) => (
            <li key={artwork.id}>
              <button type="button" className="gazi-archive-card" onClick={() => onOpenArtwork(artwork.id)}>
                <span className="gazi-archive-thumb">
                  <Image
                    src={artwork.image}
                    alt=""
                    width={Math.round(200 * Math.min(artwork.aspect, 1.6))}
                    height={Math.round(200 / Math.max(artwork.aspect, 0.62))}
                    className="gazi-archive-image"
                  />
                  {inspected.has(artwork.id) && <span className="gazi-archive-done">İncelendi</span>}
                </span>
                <span className="gazi-archive-info">
                  <strong>{artwork.title}</strong>
                  <small>{artwork.artist}</small>
                  <small>{artwork.year ?? "Yıl belirtilmemiş"}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="gazi-note">
          Eser görselleri resmî sanatçı sayfalarından alınmıştır; telif izni yayın öncesinde
          alınmalıdır.
        </p>
      </div>
    </Modal>
  );
}
