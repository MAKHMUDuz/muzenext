"use client";

import type { ArtworkDiagnostic, DebugSnapshot } from "../types";

interface DebugAssetsPanelProps {
  snapshot: DebugSnapshot | null;
  onClose: () => void;
}

const STATUS_LABELS: Record<ArtworkDiagnostic["status"], string> = {
  pending: "bekliyor",
  loaded: "yüklendi",
  failed: "başarısız",
};

/**
 * Development-only diagnostic overlay enabled with ?debugAssets=1.
 * Every number comes from the live engine snapshot (GaziMuseumEngine →
 * MaterialsLibrary diagnostics); nothing is sampled from a placeholder.
 */
export function DebugAssetsPanel({ snapshot, onClose }: DebugAssetsPanelProps) {
  return (
    <aside className="gazi-debug" aria-label="Geliştirici varlık paneli">
      <header className="gazi-debug-head">
        <div>
          <p className="gazi-eyebrow">Geliştirici · ?debugAssets=1</p>
          <h2>Varlık Tanılama</h2>
        </div>
        <button type="button" className="gazi-debug-close" onClick={onClose} aria-label="Tanılama panelini kapat">
          Kapat
        </button>
      </header>

      {!snapshot ? (
        <p className="gazi-debug-empty">3B motor henüz anlık görüntü göndermedi…</p>
      ) : (
        <>
          <dl className="gazi-debug-summary">
            <div>
              <dt>Toplam eser</dt>
              <dd>{snapshot.summary.total}</dd>
            </div>
            <div>
              <dt>Yüklü</dt>
              <dd className="is-ok">{snapshot.summary.loaded}</dd>
            </div>
            <div>
              <dt>Başarısız</dt>
              <dd className={snapshot.summary.failed > 0 ? "is-fail" : ""}>
                {snapshot.summary.failed}
              </dd>
            </div>
            <div>
              <dt>Bekleyen</dt>
              <dd>{snapshot.summary.pending}</dd>
            </div>
            <div>
              <dt>Eksik dosya</dt>
              <dd>{snapshot.summary.failed}</dd>
            </div>
            <div>
              <dt>FPS</dt>
              <dd>{snapshot.fps}</dd>
            </div>
          </dl>

          <dl className="gazi-debug-meta">
            <div>
              <dt>Renderer</dt>
              <dd>{snapshot.rendererName}</dd>
            </div>
            <div>
              <dt>Aktif görev</dt>
              <dd>{snapshot.activeMission ?? "—"}</dd>
            </div>
            <div>
              <dt>Pointer lock</dt>
              <dd>{snapshot.pointerLocked ? "Kilitli" : "Serbest"}</dd>
            </div>
          </dl>

          <div className="gazi-debug-table-wrap">
            <table className="gazi-debug-table">
              <caption>Eser doku tanılamaları ({snapshot.artworks.length})</caption>
              <thead>
                <tr>
                  <th scope="col">id / yol</th>
                  <th scope="col">durum</th>
                  <th scope="col">materyal / mesh</th>
                  <th scope="col">hata</th>
                  <th scope="col">oran</th>
                </tr>
              </thead>
              <tbody>
                {snapshot.artworks.map((artwork) => (
                  <tr
                    key={artwork.id}
                    className={
                      artwork.status === "failed"
                        ? "is-fail"
                        : artwork.status === "pending"
                          ? "is-pending"
                          : undefined
                    }
                  >
                    <td>
                      <code>{artwork.id}</code>
                      <br />
                      <small>{artwork.path}</small>
                    </td>
                    <td>
                      <span className={`gazi-debug-status is-${artwork.status}`}>
                        {STATUS_LABELS[artwork.status]}
                      </span>
                    </td>
                    <td>
                      <code>{artwork.materialName || "—"}</code>
                      <br />
                      <small>{artwork.meshVisible ? "mesh görünür" : "mesh gizli"}</small>
                    </td>
                    <td>{artwork.error ?? "—"}</td>
                    <td>
                      {artwork.actualAspect === null ? "—" : artwork.actualAspect.toFixed(3)}
                      {" / "}
                      {artwork.expectedAspect.toFixed(3)}
                      <br />
                      <small>{artwork.aspectOk ? "uygun" : "farklı"}</small>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </aside>
  );
}
