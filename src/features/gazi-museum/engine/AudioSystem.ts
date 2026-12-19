import type { SoundName } from "../types";

/**
 * Fully procedural WebAudio soundscape: no audio files are shipped. The
 * AudioContext is created only after a user gesture (the "Keşfe Başla"
 * button), respecting browser autoplay policies.
 */
export class AudioSystem {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientNodes: AudioNode[] = [];
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = true;
  private volume = 0.65;
  private ambientStarted = false;

  get isAvailable(): boolean {
    return typeof window !== "undefined" && "AudioContext" in window;
  }

  async ensure(): Promise<boolean> {
    if (!this.isAvailable) {
      return false;
    }
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.enabled ? this.volume : 0;
      this.master.connect(this.ctx.destination);
      this.noiseBuffer = this.createNoiseBuffer();
    }
    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }
    return true;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(enabled ? this.volume : 0, this.ctx.currentTime, 0.1);
    }
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.master && this.ctx && this.enabled) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.1);
    }
  }

  startAmbient(): void {
    if (!this.ctx || !this.master || this.ambientStarted) {
      return;
    }
    this.ambientStarted = true;
    const ctx = this.ctx;
    this.ambientGain = ctx.createGain();
    this.ambientGain.gain.value = 0.05;
    this.ambientGain.connect(this.master);

    // Low museum drone.
    for (const [freq, gain] of [
      [55, 0.5],
      [82.5, 0.32],
      [110.3, 0.18],
    ] as const) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = gain;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.05 + Math.random() * 0.05;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = gain * 0.4;
      lfo.connect(lfoGain);
      lfoGain.connect(g.gain);
      osc.connect(g);
      g.connect(this.ambientGain);
      osc.start();
      lfo.start();
      this.ambientNodes.push(osc, lfo, g, lfoGain);
    }

    // Airy filtered noise (courtyard wind).
    if (this.noiseBuffer) {
      const source = ctx.createBufferSource();
      source.buffer = this.noiseBuffer;
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 420;
      const g = ctx.createGain();
      g.gain.value = 0.35;
      source.connect(filter);
      filter.connect(g);
      g.connect(this.ambientGain);
      source.start();
      this.ambientNodes.push(source, filter, g);
    }
  }

  private createNoiseBuffer(): AudioBuffer {
    const ctx = this.ctx!;
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private tone(
    frequency: number,
    duration: number,
    type: OscillatorType = "sine",
    gain = 0.12,
    delay = 0,
    endFrequency?: number,
  ): void {
    if (!this.ctx || !this.master || !this.enabled) {
      return;
    }
    const ctx = this.ctx;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, start);
    if (endFrequency !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), start + duration);
    }
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gain, start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(g);
    g.connect(this.master);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  private noise(duration: number, filterFreq: number, gain = 0.08, delay = 0): void {
    if (!this.ctx || !this.master || !this.noiseBuffer || !this.enabled) {
      return;
    }
    const ctx = this.ctx;
    const start = ctx.currentTime + delay;
    const source = ctx.createBufferSource();
    source.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = filterFreq;
    filter.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    source.start(start);
    source.stop(start + duration + 0.05);
  }

  play(name: SoundName): void {
    if (!this.ctx || !this.enabled) {
      return;
    }
    switch (name) {
      case "menu":
        this.tone(660, 0.08, "sine", 0.08);
        this.tone(880, 0.1, "sine", 0.06, 0.06);
        break;
      case "open":
        this.tone(440, 0.12, "sine", 0.07);
        this.tone(660, 0.16, "sine", 0.05, 0.08);
        break;
      case "close":
        this.tone(520, 0.1, "sine", 0.06);
        this.tone(330, 0.14, "sine", 0.05, 0.06);
        break;
      case "evidence":
        this.tone(659.25, 0.18, "sine", 0.1);
        this.tone(987.77, 0.28, "sine", 0.08, 0.12);
        break;
      case "mission":
        this.tone(523.25, 0.2, "triangle", 0.08);
        this.tone(659.25, 0.2, "triangle", 0.08, 0.12);
        this.tone(783.99, 0.32, "triangle", 0.08, 0.24);
        break;
      case "document":
        this.noise(0.18, 2400, 0.06);
        this.noise(0.12, 1800, 0.05, 0.08);
        break;
      case "wrong":
        this.tone(196, 0.24, "sawtooth", 0.05);
        this.tone(146.83, 0.3, "sawtooth", 0.05, 0.12);
        break;
      case "success":
        this.tone(523.25, 0.14, "triangle", 0.08);
        this.tone(659.25, 0.14, "triangle", 0.08, 0.1);
        this.tone(783.99, 0.14, "triangle", 0.08, 0.2);
        this.tone(1046.5, 0.3, "triangle", 0.08, 0.3);
        break;
      case "chapter":
        this.tone(261.63, 0.5, "sine", 0.06);
        this.tone(392, 0.5, "sine", 0.05, 0.1);
        this.tone(523.25, 0.6, "sine", 0.04, 0.2);
        break;
      case "door":
        this.tone(90, 0.4, "sine", 0.12, 0, 50);
        this.noise(0.35, 600, 0.05);
        break;
      default:
        break;
    }
  }

  footstep(): void {
    this.noise(0.09, 900 + Math.random() * 500, 0.025);
  }

  dispose(): void {
    for (const node of this.ambientNodes) {
      try {
        if ("stop" in node && typeof (node as OscillatorNode).stop === "function") {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Already stopped.
      }
    }
    this.ambientNodes = [];
    this.ambientGain?.disconnect();
    this.ambientGain = null;
    this.master?.disconnect();
    this.master = null;
    void this.ctx?.close();
    this.ctx = null;
    this.ambientStarted = false;
  }
}
