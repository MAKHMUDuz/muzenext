"use client";

import { useCallback, useRef, useState } from "react";

interface TouchControlsProps {
  onMove: (x: number, y: number) => void;
  onInteract: () => void;
  interactLabel: string;
  interactEnabled: boolean;
}

/**
 * Mobile controls: a virtual joystick for movement plus an interaction
 * button. Camera look happens by dragging anywhere on the 3D canvas.
 */
export function TouchControls({ onMove, onInteract, interactLabel, interactEnabled }: TouchControlsProps) {
  const padRef = useRef<HTMLDivElement>(null);
  const pointerId = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0, active: false });

  const updateFromEvent = useCallback(
    (clientX: number, clientY: number) => {
      const pad = padRef.current;
      if (!pad) return;
      const rect = pad.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const max = rect.width / 2 - 12;
      let dx = clientX - centerX;
      let dy = clientY - centerY;
      const distance = Math.hypot(dx, dy);
      if (distance > max) {
        dx = (dx / distance) * max;
        dy = (dy / distance) * max;
      }
      setKnob({ x: dx, y: dy, active: true });
      onMove(dx / max, dy / max);
    },
    [onMove],
  );

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerId.current = event.pointerId;
    updateFromEvent(event.clientX, event.clientY);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointerId.current !== event.pointerId) return;
    updateFromEvent(event.clientX, event.clientY);
  };

  const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointerId.current !== event.pointerId) return;
    pointerId.current = null;
    setKnob({ x: 0, y: 0, active: false });
    onMove(0, 0);
  };

  return (
    <div className="gazi-touch" aria-hidden={false}>
      <div
        ref={padRef}
        className={`gazi-joystick ${knob.active ? "is-active" : ""}`}
        role="group"
        aria-label="Yürüme çubuğu. Parmağını sürükleyerek yürü."
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <span
          className="gazi-joystick-knob"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>
      <button
        type="button"
        className="gazi-touch-interact"
        onClick={onInteract}
        disabled={!interactEnabled}
      >
        {interactLabel}
      </button>
    </div>
  );
}
