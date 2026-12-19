"use client";

interface LoadingScreenProps {
  message?: string;
}

export function LoadingScreen({ message = "Müze hazırlanıyor…" }: LoadingScreenProps) {
  return (
    <div className="gazi-loading" role="status" aria-live="polite">
      <div className="gazi-loading-card">
        <span className="gazi-spinner" aria-hidden="true" />
        <p className="gazi-eyebrow">Gazi Üniversitesi · Taşların Hafızası</p>
        <h2>{message}</h2>
        <p className="gazi-loading-note">3B sahne ve sergi salonu oluşturuluyor…</p>
      </div>
    </div>
  );
}
