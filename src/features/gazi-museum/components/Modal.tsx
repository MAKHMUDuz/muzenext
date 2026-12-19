"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

interface ModalProps {
  onClose: () => void;
  labelledBy: string;
  children: ReactNode;
  className?: string;
  surfaceClassName?: string;
  dismissOnBackdrop?: boolean;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) =>
      !element.hasAttribute("hidden") &&
      element.getAttribute("aria-hidden") !== "true" &&
      element.offsetParent !== null,
  );
}

/**
 * Accessible modal shell: focus trap, initial focus, focus restore and
 * backdrop dismissal. Escape is handled once by the game shell so a single
 * keypress closes only the topmost panel ever.
 */
export function Modal({
  onClose,
  labelledBy,
  children,
  className,
  surfaceClassName,
  dismissOnBackdrop = true,
}: ModalProps) {
  const surfaceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const surface = surfaceRef.current;

    if (surface) {
      surface.focus({ preventScroll: true });
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !surface) {
        return;
      }
      const focusable = getFocusableElements(surface);
      if (focusable.length === 0) {
        event.preventDefault();
        surface.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || active === surface || !surface.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !surface.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, []);

  return (
    <div
      className={`gazi-modal-layer ${className ?? ""}`}
      onPointerDown={(event) => {
        // Never let a press on the panel overlay reach the 3D canvas or
        // trigger pointer lock.
        event.stopPropagation();
        if (dismissOnBackdrop && event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={surfaceRef}
        className={`gazi-modal-surface ${surfaceClassName ?? ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        onPointerDown={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

interface ModalHeaderProps {
  eyebrow?: string;
  title: string;
  titleId: string;
  onClose: () => void;
  closeLabel?: string;
}

export function ModalHeader({
  eyebrow,
  title,
  titleId,
  onClose,
  closeLabel = "Kapat",
}: ModalHeaderProps) {
  return (
    <header className="gazi-modal-header">
      <div>
        {eyebrow && <p className="gazi-eyebrow">{eyebrow}</p>}
        <h2 id={titleId} className="gazi-modal-title">
          {title}
        </h2>
      </div>
      <button
        type="button"
        className="gazi-icon-button"
        onClick={onClose}
        aria-label={closeLabel}
        title={`${closeLabel} (Esc veya X)`}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path
            d="M6 6l12 12M18 6L6 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </header>
  );
}
