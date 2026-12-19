interface VolumeControlProps {
  isMuted: boolean;
  volumeLevel: number;
  onMuteToggle: () => void;
  onVolumeChange: (value: number) => void;
}

export function VolumeControl({
  isMuted,
  volumeLevel,
  onMuteToggle,
  onVolumeChange,
}: VolumeControlProps) {
  const icon =
    isMuted ? "🔇" : volumeLevel > 0.5 ? "🔊" : volumeLevel > 0 ? "🔉" : "🔇";

  return (
    <div className="volume-control">
      <button
        type="button"
        onClick={onMuteToggle}
        title={isMuted ? "Sesi Aç" : "Sesi Kapat"}
        aria-label={isMuted ? "Ortam sesini aç" : "Ortam sesini kapat"}
      >
        {icon}
      </button>
      <span className="serif-font text-[9px] uppercase tracking-[2px] text-[#b4a58c]">
        Ortam Sesi
      </span>
      <input
        type="range"
        className="volume-slider"
        min="0"
        max="1"
        step="0.01"
        value={isMuted ? 0 : volumeLevel}
        disabled={isMuted}
        aria-label="Ortam sesi düzeyi"
        aria-valuetext={`Yüzde ${Math.round((isMuted ? 0 : volumeLevel) * 100)}`}
        onChange={(event) => onVolumeChange(Number.parseFloat(event.target.value))}
      />
    </div>
  );
}
