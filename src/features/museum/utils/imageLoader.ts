export function loadImageWithRetry(
  url: string,
  retries = 3,
  delay = 500,
): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const attempt = (remaining: number) => {
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.onload = () => resolve(image);
      image.onerror = () => {
        if (remaining > 0) {
          window.setTimeout(
            () => attempt(remaining - 1),
            delay * (4 - remaining),
          );
        } else {
          resolve(null);
        }
      };
      image.src = url;
    };

    attempt(retries);
  });
}
