"use client";

import { useState } from "react";
import Image from "next/image";

import type { ArtworkLoadStatus, ArtworkRecord } from "../types";
import { getArtwork } from "../data/collection";
import { CheckIcon, CompassIcon } from "./Icons";
import { Modal, ModalHeader } from "./Modal";

interface ArtworkPanelProps {
  artworkId: string;
  inspected: boolean;
  textureStatus: ArtworkLoadStatus | null;
  textureError: string | null;
  onRetryTexture: () => void;
  onClose: () => void;
}

type ImageState = "loading" | "loaded" | "error";

const TEXTURE_STATUS_LABELS: Record<ArtworkLoadStatus, string> = {
  pending: "3B doku yükleniyor",
  loaded: "3B doku hazır",
  failed: "3B doku yüklenemedi",
};

export function ArtworkPanel({
  artworkId,
  inspected,
  textureStatus,
  textureError,
  onRetryTexture,
  onClose,
}: ArtworkPanelProps) {
  const artwork = getArtwork(artworkId);
  if (!artwork) {
    return null;
  }

  return (
    <Modal
      onClose={onClose}
      labelledBy="gazi-artwork-title"
      surfaceClassName="gazi-panel gazi-panel--artwork"
    >
      <ModalHeader
        eyebrow="Sergi Salonu · Gazi Koleksiyonu"
        title={artwork.title}
        titleId="gazi-artwork-title"
        onClose={onClose}
        closeLabel="Eser panelini kapat"
      />
      <div className="gazi-panel-body gazi-artwork-body">
        <ArtworkFigure
          key={artwork.id}
          artwork={artwork}
          textureStatus={textureStatus}
          textureError={textureError}
          onRetry={onRetryTexture}
        />

        <dl className="gazi-artwork-meta">
          <div>
            <dt>Sanatçı</dt>
            <dd>{artwork.artist}</dd>
          </div>
          <div>
            <dt>Yıl</dt>
            <dd>{artwork.year ?? "Resmî künyede belirtilmemiş"}</dd>
          </div>
          <div>
            <dt>Teknik</dt>
            <dd>{artwork.technique}</dd>
          </div>
          <div>
            <dt>Ölçüler</dt>
            <dd>{artwork.dimensions}</dd>
          </div>
          <div>
            <dt>Koleksiyon</dt>
            <dd>Gazi Üniversitesi Resim ve Heykel Müzesi</dd>
          </div>
          <div>
            <dt>Durum</dt>
            <dd className={inspected ? "is-done" : undefined}>
              {inspected ? (
                <>
                  <CheckIcon width={14} height={14} /> İncelendi · kanıt defterinde
                </>
              ) : (
                "Henüz incelenmedi"
              )}
            </dd>
          </div>
        </dl>

        <section className="gazi-observation" aria-label="Gözlem notu">
          <h3>Gözlem Notu</h3>
          <p>{artwork.observationPrompt}</p>
          <p className="gazi-note">
            Bu sorular bir izleyici alıştırmasıdır; eser hakkındaki olgusal bilgiler yukarıdaki
            künyede verilmiştir.
          </p>
        </section>

        <section className="gazi-catalogue-note" aria-label="Katalog notu">
          <h3>Katalog Notu</h3>
          <p>{artwork.catalogueNote}</p>
        </section>

        <footer className="gazi-source-footer">
          <h3>Kaynak</h3>
          <ul>
            <li>
              <a href={artwork.artistPageUrl} target="_blank" rel="noreferrer">
                {artwork.artistPageTitle}
              </a>
              <span>Gazi Üniversitesi Resim ve Heykel Müzesi resmî sanatçı sayfası</span>
            </li>
          </ul>
        </footer>
      </div>
    </Modal>
  );
}

interface ArtworkFigureProps {
  artwork: ArtworkRecord;
  textureStatus: ArtworkLoadStatus | null;
  textureError: string | null;
  onRetry: () => void;
}

function ArtworkFigure({ artwork, textureStatus, textureError, onRetry }: ArtworkFigureProps) {
  const [imageState, setImageState] = useState<ImageState>("loading");
  const [attempt, setAttempt] = useState(0);
  const [actualAspect, setActualAspect] = useState<number | null>(null);

  const aspectWidth = artwork.aspect >= 1 ? 760 : Math.round(760 * artwork.aspect);
  const aspectHeight = artwork.aspect >= 1 ? Math.round(760 / artwork.aspect) : 760;
  const aspectMatches =
    actualAspect === null ? null : Math.abs(actualAspect - artwork.aspect) <= 0.04;

  const retry = () => {
    setAttempt((value) => value + 1);
    setImageState("loading");
    setActualAspect(null);
    onRetry();
  };

  return (
    <>
      <figure className="gazi-artwork-figure">
        <div className="gazi-artwork-frame">
          {imageState !== "error" && (
            <Image
              key={`${artwork.id}-${attempt}`}
              src={artwork.image}
              alt={artwork.imageAlt}
              width={aspectWidth}
              height={aspectHeight}
              className="gazi-artwork-image"
              sizes="(max-width: 900px) 92vw, 640px"
              onLoad={(event) => {
                const image = event.currentTarget;
                if (image.naturalWidth > 0 && image.naturalHeight > 0) {
                  setActualAspect(
                    Math.round((image.naturalWidth / image.naturalHeight) * 1000) / 1000,
                  );
                }
                setImageState("loaded");
              }}
              onError={() => setImageState("error")}
            />
          )}

          {imageState === "loading" && (
            <div className="gazi-artwork-loading" role="status">
              <span className="gazi-spinner" aria-hidden="true" />
              <span>Eser görseli yükleniyor…</span>
            </div>
          )}

          {imageState === "error" && (
            <div className="gazi-artwork-failure" role="alert">
              <p className="gazi-eyebrow">Görsel yüklenemedi</p>
              <strong>{artwork.title}</strong>
              <p>
                Resmî müze sayfasından alınan görsel şu anda gösterilemiyor. Dosya yolu:{" "}
                <code>{artwork.image}</code>
                {textureError ? ` · 3B doku hatası: ${textureError}` : ""}
              </p>
              <button type="button" className="gazi-secondary-button" onClick={retry}>
                Görseli Yeniden Dene
              </button>
            </div>
          )}
        </div>
        <figcaption>
          {artwork.artist}, <em>{artwork.title}</em>
          {artwork.year ? `, ${artwork.year}` : ""}. {artwork.technique}, {artwork.dimensions}.
        </figcaption>
      </figure>

      <div className="gazi-artwork-diag">
        <span
          className={`gazi-artwork-diag-item ${
            aspectMatches === false ? "is-warn" : aspectMatches ? "is-ok" : ""
          }`}
        >
          <CompassIcon width={14} height={14} />
          {aspectMatches === null
            ? `Beklenen en-boy oranı: ${artwork.aspect.toFixed(3)}`
            : aspectMatches
              ? `En-boy oranı doğrulandı: ${actualAspect?.toFixed(3)} ≈ ${artwork.aspect.toFixed(3)}`
              : `Oran farkı: görsel ${actualAspect?.toFixed(3)} · künye ${artwork.aspect.toFixed(3)}`}
        </span>
        {textureStatus && (
          <span
            className={`gazi-artwork-diag-item ${
              textureStatus === "failed" ? "is-warn" : textureStatus === "loaded" ? "is-ok" : ""
            }`}
          >
            {TEXTURE_STATUS_LABELS[textureStatus]}
          </span>
        )}
      </div>

      {textureStatus === "failed" && (
        <div className="gazi-artwork-engine-warning" role="alert">
          <div>
            <strong>3B sahnedeki tablo dokusu yüklenemedi.</strong>
            <p>
              {textureError ??
                "Doku isteği başarısız oldu. Sahnedeki tablo yer tutucu kartla gösteriliyor."}
            </p>
          </div>
          <button type="button" className="gazi-secondary-button" onClick={onRetry}>
            Yeniden Dene
          </button>
        </div>
      )}
    </>
  );
}
