import Image from "next/image";

import type { Artwork } from "../types/artwork";

interface EncyclopediaPanelProps {
  artworks: Artwork[];
  viewedCount: number;
  totalArtworks: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onClose: () => void;
  onSelectArtwork: (artwork: Artwork) => void;
}

export function EncyclopediaPanel({
  artworks,
  viewedCount,
  totalArtworks,
  searchQuery,
  onSearchChange,
  onClose,
  onSelectArtwork,
}: EncyclopediaPanelProps) {
  return (
    <div
      className="fixed inset-0 z-[1000] flex flex-col items-center bg-[#0f0e0d]/98 p-12 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="encyclopedia-title"
    >
      <div className="mb-6 flex w-full max-w-5xl items-center justify-between border-b border-white/10 pb-6">
        <div>
          <h2
            id="encyclopedia-title"
            className="museum-font text-4xl tracking-[6px] text-[#c9a962]"
          >
            MÜZE ARŞİVİ
          </h2>
          <p className="serif-font mt-1 text-xs tracking-[2px] text-white/30">
            Keşfedilen Eserler
          </p>
        </div>
        <button
          type="button"
          className="text-4xl text-white/30 transition-colors duration-300 hover:text-[#c9a962]"
          onClick={onClose}
          aria-label="Müze arşivini kapat"
        >
          ×
        </button>
      </div>
      <div className="mb-6 w-full max-w-5xl">
        <div className="search-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-bar"
            placeholder="Eser, sanatçı veya salon ara..."
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            autoFocus
          />
        </div>
      </div>
      <div className="mb-6 flex w-full max-w-5xl items-center gap-4">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/5">
          <div
            className="h-full bg-gradient-to-r from-[#8b7355] via-[#c9a962] to-[#8b7355]"
            style={{ width: `${(viewedCount / totalArtworks) * 100}%` }}
          />
        </div>
        <p className="mono-font text-sm text-[#b4a58c]">
          {viewedCount} / {totalArtworks}
        </p>
      </div>
      <div className="grid w-full max-w-5xl grid-cols-2 gap-6 overflow-y-auto pr-4 pb-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {artworks.map((artwork) => (
          <button
            type="button"
            key={artwork.id}
            className="encyclopedia-item group cursor-pointer text-left"
            onClick={() => onSelectArtwork(artwork)}
            aria-label={`${artwork.title} eserini aç`}
          >
            <div className="relative mb-3 aspect-square overflow-hidden rounded-lg border border-white/5 transition-colors duration-300 group-hover:border-[#c9a962]/40">
              <Image
                src={artwork.image}
                alt={artwork.title}
                fill
                sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 20vw"
                className="h-full w-full object-cover grayscale transition-all duration-500 group-hover:scale-105 group-hover:grayscale-0"
              />
            </div>
            <h4 className="museum-font mb-1 truncate text-sm text-white">
              {artwork.title}
            </h4>
            <p className="truncate text-[10px] uppercase tracking-[1px] text-[#8b7355]">
              {artwork.artist}
            </p>
          </button>
        ))}
        {artworks.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-24 text-center">
            <div className="mb-4 text-6xl opacity-20">{searchQuery ? "🔍" : "🖼️"}</div>
            <p className="serif-font text-xl italic text-white/20">
              {searchQuery
                ? "Sonuç bulunamadı..."
                : "Henüz keşfedilmiş eser bulunmuyor..."}
            </p>
            <p className="serif-font mt-1 text-sm text-white/10">
              {searchQuery
                ? "Farklı bir arama terimi deneyin"
                : "Müzeyi gezmeye başla ve ilk eserini keşfet"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
