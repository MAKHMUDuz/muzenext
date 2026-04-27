interface InteractionPromptProps {
  visible: boolean;
}

export function InteractionPrompt({ visible }: InteractionPromptProps) {
  return (
    <div className={`interaction-prompt ${visible ? "!block" : ""}`}>
      <span className="flex items-center gap-2">
        Eseri İncele
        <span className="key-badge">E</span>
      </span>
    </div>
  );
}
