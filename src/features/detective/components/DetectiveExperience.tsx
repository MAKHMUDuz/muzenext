"use client";

import dynamic from "next/dynamic";

const DetectiveGame = dynamic(
  () => import("./DetectiveGame").then((module) => module.DetectiveGame),
  {
    ssr: false,
    loading: () => (
      <div className="detective-root detective-boot">
        <div className="detective-boot-card" role="status" aria-live="polite">
          <span className="detective-spinner" aria-hidden="true" />
          <p>Vaka dosyası açılıyor…</p>
        </div>
      </div>
    ),
  },
);

export function DetectiveExperience() {
  return <DetectiveGame />;
}
