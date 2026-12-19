"use client";

interface TouchControlsProps {
  onMove: (x: number, y: number) => void;
}

const DIRECTIONS: { x: number; y: number; label: string; className: string; glyph: string }[] = [
  { x: 0, y: -1, label: "İleri yürü", className: "is-up", glyph: "▲" },
  { x: -1, y: 0, label: "Sola yürü", className: "is-left", glyph: "◀" },
  { x: 1, y: 0, label: "Sağa yürü", className: "is-right", glyph: "▶" },
  { x: 0, y: 1, label: "Geri yürü", className: "is-down", glyph: "▼" },
];

export function TouchControls({ onMove }: TouchControlsProps) {
  return (
    <div className="detective-touch-controls" aria-label="Dokunmatik hareket kontrolleri">
      <div className="detective-dpad">
        {DIRECTIONS.map((direction) => (
          <button
            key={direction.className}
            type="button"
            className={`detective-dpad-button ${direction.className}`}
            aria-label={direction.label}
            onPointerDown={(event) => {
              event.preventDefault();
              onMove(direction.x, direction.y);
            }}
            onPointerUp={() => onMove(0, 0)}
            onPointerCancel={() => onMove(0, 0)}
            onPointerLeave={() => onMove(0, 0)}
            onContextMenu={(event) => event.preventDefault()}
          >
            <span aria-hidden="true">{direction.glyph}</span>
          </button>
        ))}
        <span className="detective-dpad-center" aria-hidden="true" />
      </div>
    </div>
  );
}
