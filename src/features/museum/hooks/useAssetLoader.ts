import { useEffect, useRef, useState } from "react";

import { artworksData } from "../data/artworks";
import { loadImageWithRetry } from "../utils/imageLoader";

export function useAssetLoader() {
  const loadedImagesRef = useRef<Record<number, HTMLImageElement | null>>({});
  const [loading, setLoading] = useState(true);
  const [loadingPercent, setLoadingPercent] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadImages = async () => {
      let loaded = 0;
      const total = artworksData.length;

      const promises = artworksData.map(async (artwork) => {
        const image = await loadImageWithRetry(artwork.image);
        if (cancelled) {
          return;
        }

        loadedImagesRef.current[artwork.id] = image;
        loaded += 1;
        setLoadingPercent((loaded / total) * 100);
      });

      await Promise.all(promises);

      if (!cancelled) {
        setLoading(false);
      }
    };

    void loadImages();

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    loading,
    loadingPercent,
    loadedImagesRef,
  };
}
