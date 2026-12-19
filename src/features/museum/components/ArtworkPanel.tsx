import Image from "next/image";

import type { Artwork } from "../types/artwork";

interface ArtworkPanelProps {
  artwork: Artwork | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ArtworkPanel({
  artwork,
  isOpen,
  onClose,
}: ArtworkPanelProps) {
  return (
    <>
      <div
        className={`artwork-overlay ${isOpen ? "open" : ""}`}
        onClick={onClose}
      />

      {/* Large centered artwork image */}
      {artwork && isOpen && (
        <div
          className="artwork-showcase"
          onClick={onClose}
        >
          <div
            className="artwork-showcase-frame"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="artwork-showcase-mat">
              <Image
                src={artwork.image}
                alt={artwork.title}
                width={1200}
                height={900}
                sizes="60vw"
                className="artwork-showcase-img"
                loading="eager"
              />
            </div>
            <div className="artwork-showcase-plaque">
              <span className="artwork-showcase-plaque-title">{artwork.title}</span>
              <span className="artwork-showcase-plaque-artist">{artwork.artist}, {artwork.year}</span>
            </div>
          </div>
        </div>
      )}

      {/* Right info panel */}
      <div
        className={`artwork-panel ${isOpen ? "open" : ""}`}
        role="dialog"
        aria-modal={isOpen ? true : undefined}
        aria-hidden={!isOpen}
        aria-labelledby="artwork-panel-title"
      >
        {artwork && (
          <div className="artwork-panel-inner">
            <div className="relative z-10 p-10 pb-16">
              <div className="panel-child mb-6 flex items-center justify-between">
                <button
                  className="serif-font flex items-center gap-2 text-sm text-white/40 transition-colors duration-300 hover:text-[#c9a962]"
                  onClick={onClose}
                >
                  <span className="text-2xl">←</span>
                  <span className="text-xs uppercase tracking-[2px]">Geri</span>
                </button>
                <button
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-lg text-white/30 transition-all duration-300 hover:border-[#c9a962]/40 hover:text-[#c9a962]"
                  onClick={onClose}
                  aria-label="Eser detayını kapat"
                >
                  ✕
                </button>
              </div>

              {/* Small thumbnail in panel */}
              <div className="panel-child artwork-image-container mb-8">
                <Image
                  src={artwork.image}
                  alt={artwork.title}
                  width={600}
                  height={450}
                  sizes="520px"
                  className="max-h-[25vh] w-full object-contain p-2"
                />
              </div>

              <div className="panel-child mb-4">
                <span className="category-tag">{artwork.room}</span>
              </div>
              <h1
                id="artwork-panel-title"
                className="panel-child museum-font mt-2 mb-2 text-[28px] leading-tight tracking-[1px] text-white"
              >
                {artwork.title}
              </h1>
              <p className="panel-child serif-font mb-2 text-lg italic text-[#c9a962]">
                {artwork.artist}, {artwork.year}
              </p>
              <div className="panel-child panel-divider" />
              <div className="panel-child mb-6">
                <p className="serif-font mb-3 flex items-center gap-2 text-[10px] uppercase tracking-[3px] text-[#c9a962]/60">
                  <span className="inline-block h-px w-4 bg-[#c9a962]/30" />
                  Eser Hikayesi
                </p>
                <p className="serif-font text-[15px] leading-[1.8] text-white/70">
                  {artwork.desc}
                </p>
              </div>
              <div className="panel-child mb-6 grid grid-cols-2 gap-3">
                <div className="artwork-info-card">
                  <p className="mb-1.5 text-[9px] uppercase tracking-[2px] text-[#c9a962]/50">
                    Teknik
                  </p>
                  <p className="text-[15px] font-medium text-white">{artwork.technique}</p>
                </div>
                <div className="artwork-info-card">
                  <p className="mb-1.5 text-[9px] uppercase tracking-[2px] text-[#c9a962]/50">
                    Boyutlar
                  </p>
                  <p className="text-[15px] font-medium text-white">{artwork.size}</p>
                </div>
                <div className="artwork-info-card">
                  <p className="mb-1.5 text-[9px] uppercase tracking-[2px] text-[#c9a962]/50">
                    Konum
                  </p>
                  <p className="text-[15px] font-medium text-white">{artwork.location}</p>
                </div>
                <div className="artwork-info-card">
                  <p className="mb-1.5 text-[9px] uppercase tracking-[2px] text-[#c9a962]/50">
                    Yıl
                  </p>
                  <p className="text-[15px] font-medium text-white">{artwork.year}</p>
                </div>
              </div>
              <div className="panel-child artist-bio-box mb-8">
                <p className="mb-3 flex items-center gap-2 text-[10px] uppercase tracking-[3px] text-[#c9a962]/60">
                  <span>💬</span>
                  Sanatçı Notu
                </p>
                <p className="serif-font text-[14px] leading-[1.8] italic text-white/55">
                  {artwork.bio}
                </p>
              </div>
              <button className="panel-child museum-btn w-full" onClick={onClose}>
                ← Galeriye Dön
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
