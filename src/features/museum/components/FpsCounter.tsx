interface FpsCounterProps {
  visible: boolean;
  fps: number;
}

export function FpsCounter({ visible, fps }: FpsCounterProps) {
  if (!visible) {
    return null;
  }

  return <div className="fps-counter">FPS: {fps}</div>;
}
