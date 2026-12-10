import { RarityTier } from '../types/game';

/**
 * 8-bit chiptune Web Audio synthesizer (square & triangle stepped tones).
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume: number = 0.045,
    delay: number = 0,
    freqEnd?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.015);
  }

  public playShrinkStart() {
    this.tone(330, 0.08, 'square', 0.04, 0);
    this.tone(440, 0.08, 'square', 0.04, 0.07);
    this.tone(660, 0.14, 'square', 0.045, 0.14);
  }

  public playQuantumWarp(ordersShrunk: number) {
    if (ordersShrunk <= 0) return;
    const steps = ordersShrunk >= 3 ? 6 : 4;
    const base = ordersShrunk >= 4 ? 260 : 200;
    for (let i = 0; i < steps; i++) {
      this.tone(base * Math.pow(1.22, i), 0.09, 'triangle', 0.05, 0.04 + i * 0.065);
    }
  }

  public playTick() {
    this.tone(988, 0.045, 'square', 0.035, 0);
  }

  public playReject() {
    this.tone(185, 0.09, 'square', 0.045, 0);
    this.tone(130, 0.14, 'square', 0.045, 0.08);
  }

  public playTierSound(tier: RarityTier) {
    switch (tier) {
      case 'miss':
        this.tone(246.94, 0.12, 'square', 0.04, 0);
        this.tone(185.0, 0.16, 'square', 0.04, 0.1);
        this.tone(138.59, 0.24, 'triangle', 0.05, 0.2);
        break;
      case 'plankton':
        this.tone(392.0, 0.09, 'square', 0.04, 0);
        this.tone(493.88, 0.14, 'square', 0.04, 0.08);
        break;
      case 'too_clever':
        this.tone(440.0, 0.09, 'square', 0.04, 0);
        this.tone(392.0, 0.16, 'square', 0.04, 0.09);
        break;
      case 'schooler':
        this.tone(440.0, 0.08, 'square', 0.04, 0);
        this.tone(554.37, 0.08, 'square', 0.04, 0.07);
        this.tone(659.25, 0.15, 'square', 0.04, 0.14);
        break;
      case 'rare':
        this.tone(523.25, 0.08, 'square', 0.04, 0);
        this.tone(659.25, 0.08, 'square', 0.04, 0.065);
        this.tone(783.99, 0.1, 'square', 0.04, 0.13);
        this.tone(1046.5, 0.18, 'triangle', 0.055, 0.2);
        break;
      case 'deep_cut':
        this.tone(587.33, 0.07, 'square', 0.04, 0);
        this.tone(739.99, 0.07, 'square', 0.04, 0.06);
        this.tone(880.0, 0.08, 'square', 0.04, 0.12);
        this.tone(1174.66, 0.22, 'square', 0.045, 0.18);
        break;
      case 'krillion':
        this.tone(587.33, 0.07, 'square', 0.045, 0);
        this.tone(739.99, 0.07, 'square', 0.045, 0.06);
        this.tone(880.0, 0.07, 'square', 0.045, 0.12);
        this.tone(1174.66, 0.08, 'square', 0.045, 0.18);
        this.tone(1479.98, 0.1, 'square', 0.045, 0.24);
        this.tone(1760.0, 0.28, 'triangle', 0.06, 0.31);
        break;
    }
  }

  public playStreakActivate(streakCount: number) {
    const base = streakCount >= 3 ? 659.25 : 523.25;
    this.tone(base, 0.07, 'square', 0.045, 0.12);
    this.tone(base * 1.25, 0.07, 'square', 0.045, 0.19);
    this.tone(base * 1.5, 0.14, 'triangle', 0.055, 0.26);
  }

  public playScaleDive(ordersShrunk: number) {
    if (ordersShrunk <= 0) return;
    // Descending 8-bit thruster plunge sweep + high-velocity step pulses
    this.tone(620, 0.22, 'sawtooth', 0.025, 0, 140);
    this.tone(440, 0.32, 'triangle', 0.04, 0.06, 95);
    const blips = ordersShrunk >= 1.5 ? 5 : 3;
    for (let i = 0; i < blips; i++) {
      this.tone(740 - i * 85, 0.055, 'square', 0.025, 0.14 + i * 0.11);
    }
  }

  public playFoamGlitchRecoil() {
    // Red pixel glitch burst + upward 1-step recoil knockback
    this.tone(150, 0.06, 'sawtooth', 0.055, 0, 85);
    this.tone(110, 0.06, 'square', 0.05, 0.055, 195);
    this.tone(92, 0.07, 'sawtooth', 0.05, 0.11, 65);
    this.tone(220, 0.18, 'square', 0.04, 0.19, 410);
  }

  public playEventHorizonStart() {
    this.tone(220, 0.09, 'triangle', 0.05, 0, 330);
    this.tone(330, 0.09, 'triangle', 0.05, 0.08, 440);
    this.tone(440, 0.12, 'square', 0.045, 0.16, 659.25);
    this.tone(880, 0.26, 'triangle', 0.055, 0.26);
  }

  public playHeartbeatTick() {
    this.tone(110, 0.075, 'triangle', 0.06, 0, 75);
    this.tone(95, 0.09, 'square', 0.035, 0.11, 65);
  }

  public playRpGain(speedMultiplier: number = 1.0) {
    const boost = speedMultiplier >= 2.0 ? 1.25 : speedMultiplier >= 1.5 ? 1.12 : 1.0;
    this.tone(523.25 * boost, 0.07, 'triangle', 0.05, 0);
    this.tone(659.25 * boost, 0.07, 'triangle', 0.05, 0.06);
    this.tone(1046.5 * boost, 0.18, 'square', 0.045, 0.12);
  }

  public playRpLoss() {
    this.tone(220, 0.11, 'sawtooth', 0.045, 0, 140);
    this.tone(146.83, 0.2, 'square', 0.045, 0.1, 92.5);
  }

  public playRankAscension() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    notes.forEach((n, idx) => {
      this.tone(n, idx === notes.length - 1 ? 0.35 : 0.09, 'triangle', 0.055, idx * 0.075);
    });
  }
}

export const soundEngine = new SoundEngine();
