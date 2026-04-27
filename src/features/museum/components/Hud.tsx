interface HudProps {
  roomName: string;
  viewedCount: number;
  totalArtworks: number;
  timeSpent: string;
  showControls: boolean;
  onShowControls: (visible: boolean) => void;
  onOpenEncyclopedia: () => void;
}

export function Hud({
  roomName,
  viewedCount,
  totalArtworks,
  timeSpent,
  showControls,
  onShowControls,
  onOpenEncyclopedia,
}: HudProps) {
  const viewedPercent = Math.round((viewedCount / totalArtworks) * 100);

  return (
    <>
      <div className="pointer-events-none fixed right-0 bottom-0 left-0 z-[100] h-32 bg-gradient-to-t from-black/60 via-black/30 to-transparent" />
      <div className="fixed bottom-5 left-1/2 z-[150] w-[90%] max-w-5xl -translate-x-1/2">
        <div className="ui-panel flex h-20 items-center px-1 py-1">
          <div className="flex h-full min-w-[220px] flex-col justify-center rounded-l-xl border-r border-white/10 px-6">
            <p className="serif-font mb-1 text-[9px] uppercase tracking-[2px] text-[#b4a58c]">
              Mevcut Salon
            </p>
            <h2 className="museum-font truncate text-lg text-white">{roomName}</h2>
          </div>
          <div className="flex flex-1 items-center gap-8 px-8">
            <div className="flex-1">
              <div className="mb-2 flex items-end justify-between">
                <p className="serif-font text-[9px] uppercase tracking-[2px] text-[#8b7355]">
                  Keşif İlerlemesi
                </p>
                <p className="mono-font text-xs text-[#b4a58c]">%{viewedPercent}</p>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/5">
                <div
                  className="h-full bg-gradient-to-r from-[#8b7355] via-[#c9a962] to-[#8b7355] transition-all duration-1000 ease-out"
                  style={{ width: `${(viewedCount / totalArtworks) * 100}%` }}
                />
              </div>
            </div>
            <div className="flex shrink-0 gap-8">
              <div className="border-r border-white/10 px-4 text-center">
                <p className="serif-font mb-1 text-[8px] uppercase tracking-[2px] text-[#8b7355]">
                  Eserler
                </p>
                <p className="museum-font text-xl text-white">
                  {viewedCount}
                  <span className="ml-1 text-xs text-[#8b7355]">/ {totalArtworks}</span>
                </p>
              </div>
              <div className="px-4 text-center">
                <p className="serif-font mb-1 text-[8px] uppercase tracking-[2px] text-[#8b7355]">
                  Süre
                </p>
                <p className="museum-font mono-font text-xl text-white">{timeSpent}</p>
              </div>
            </div>
          </div>
          <button
            className="serif-font pointer-events-auto h-full rounded-r-xl border-l border-white/10 bg-white/5 px-8 text-xs uppercase tracking-[2px] text-[#b4a58c] transition-all duration-300 hover:bg-white/10 hover:text-[#c9a962]"
            onClick={onOpenEncyclopedia}
          >
            Koleksiyon
          </button>
        </div>
      </div>
      <div className="fixed bottom-5 left-5 z-[150] flex flex-col items-start gap-3">
        {showControls && (
          <div className="ui-panel min-w-[240px] space-y-3 rounded-xl p-6 text-xs text-white/70">
            <p className="museum-font mb-3 border-b border-white/10 pb-2 text-xs uppercase tracking-[2px] text-[#b4a58c]">
              Kontroller
            </p>
            <div className="flex items-center justify-between">
              <span className="serif-font">Hareket</span>
              <div className="flex gap-1">
                <span className="key-badge !m-0 !text-xs">W</span>
                <span className="key-badge !m-0 !text-xs">A</span>
                <span className="key-badge !m-0 !text-xs">S</span>
                <span className="key-badge !m-0 !text-xs">D</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="serif-font">İncele / Kapat</span>
              <span className="key-badge !m-0 !text-xs">E</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="serif-font">Harita</span>
              <span className="key-badge !m-0 !text-xs">M</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="serif-font">Gezinme</span>
              <span className="key-badge !m-0 !px-2 !text-xs">MOUSE</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="serif-font">FPS Göster</span>
              <span className="key-badge !m-0 !text-xs">F3</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="serif-font">Tam Ekran</span>
              <span className="key-badge !m-0 !text-xs">F11</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="serif-font">Kapat</span>
              <span className="key-badge !m-0 !text-xs">ESC</span>
            </div>
          </div>
        )}
        <button
          className="help-btn"
          onMouseEnter={() => onShowControls(true)}
          onMouseLeave={() => onShowControls(false)}
        >
          ?
        </button>
      </div>
    </>
  );
}
