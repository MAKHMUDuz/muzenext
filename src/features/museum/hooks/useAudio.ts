import { useRef, useState } from "react";

import { MuseumAudioSystem } from "../audio/MuseumAudioSystem";
import { clamp } from "../utils/clamp";

export function useAudio() {
  const audioRef = useRef<MuseumAudioSystem>(new MuseumAudioSystem());
  const audioInitializedRef = useRef(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(0.3);

  const initAudio = () => {
    if (!audioInitializedRef.current) {
      audioRef.current.init();
      audioInitializedRef.current = true;
    }
  };

  const handleVolumeChange = (value: number) => {
    const nextVolume = clamp(value, 0, 1);
    setVolumeLevel(nextVolume);
    audioRef.current.setVolume(nextVolume);
  };

  const handleMuteToggle = () => {
    const muted = audioRef.current.toggleMute();
    setIsMuted(muted);
  };

  return {
    audioRef,
    initAudio,
    isMuted,
    volumeLevel,
    handleVolumeChange,
    handleMuteToggle,
  };
}
