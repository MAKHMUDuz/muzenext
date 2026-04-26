export function startGameLoop(step: () => void): () => void {
  let requestId: number | null = null;

  const loop = () => {
    step();
    requestId = window.requestAnimationFrame(loop);
  };

  requestId = window.requestAnimationFrame(loop);

  return () => {
    if (requestId !== null) {
      window.cancelAnimationFrame(requestId);
      requestId = null;
    }
  };
}
