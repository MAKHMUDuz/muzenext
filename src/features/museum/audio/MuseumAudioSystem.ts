import { clamp } from "../utils/clamp";

export class MuseumAudioSystem {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientSource: AudioBufferSourceNode | null = null;
  private initialized = false;
  private footstepTimer = 0;
  private _volume = 0.3;
  private _muted = false;

  get volume(): number {
    return this._volume;
  }

  get muted(): boolean {
    return this._muted;
  }

  init(): void {
    if (this.initialized) {
      return;
    }

    try {
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this._volume;
      this.masterGain.connect(this.ctx.destination);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0;
      this.ambientGain.connect(this.masterGain);

      this.startAmbient();
      this.initialized = true;
      this.ambientGain.gain.linearRampToValueAtTime(
        0.08,
        this.ctx.currentTime + 2,
      );
    } catch {
      // Audio is optional in unsupported environments.
    }
  }

  setVolume(volume: number): void {
    this._volume = clamp(volume, 0, 1);

    if (this.masterGain) {
      this.masterGain.gain.value = this._muted ? 0 : this._volume;
    }
  }

  toggleMute(): boolean {
    this._muted = !this._muted;

    if (this.masterGain) {
      this.masterGain.gain.value = this._muted ? 0 : this._volume;
    }

    return this._muted;
  }

  playFootstep(speed: number): void {
    if (!this.ctx || !this.masterGain || !this.initialized) {
      return;
    }

    const interval = Math.max(8, 30 - speed * 10);
    this.footstepTimer += 1;

    if (this.footstepTimer < interval) {
      return;
    }

    this.footstepTimer = 0;
    const oscillator = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = 80 + Math.random() * 40;
    gain.gain.value = 0.04 + Math.random() * 0.02;
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      this.ctx.currentTime + 0.08,
    );

    oscillator.connect(gain);
    gain.connect(this.masterGain);
    oscillator.start();
    oscillator.stop(this.ctx.currentTime + 0.08);
  }

  playProximityChime(): void {
    if (!this.ctx || !this.masterGain || !this.initialized) {
      return;
    }

    const oscillator = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = 800;
    oscillator.frequency.exponentialRampToValueAtTime(
      600,
      this.ctx.currentTime + 0.3,
    );
    gain.gain.value = 0.03;
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      this.ctx.currentTime + 0.4,
    );

    oscillator.connect(gain);
    gain.connect(this.masterGain);
    oscillator.start();
    oscillator.stop(this.ctx.currentTime + 0.4);
  }

  resetFootstepTimer(): void {
    this.footstepTimer = 0;
  }

  private startAmbient(): void {
    if (!this.ctx || !this.ambientGain) {
      return;
    }

    const bufferSize = this.ctx.sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;

    for (let index = 0; index < bufferSize; index += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[index] = lastOut * 3.5;
    }

    this.ambientSource = this.ctx.createBufferSource();
    this.ambientSource.buffer = buffer;
    this.ambientSource.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 400;
    filter.Q.value = 0.5;

    this.ambientSource.connect(filter);
    filter.connect(this.ambientGain);
    this.ambientSource.start();
  }
}
