"use client";

import type { SkyMood } from "@/src/data/types";

/**
 * Anime-Inspired Procedural Web Audio SFX & Ambient Engine:
 * - Zero external MP3 files (instant, offline-ready, works on GitHub Pages with zero 404s)
 * - Strictly opt-in (off by default; unlocks cleanly on the user's first Sound toggle)
 * - Includes: woodblock UI click, shamisen hover whisper, sliding shoji + taiko boom,
 *   speed-line whoosh, DON! impact slam, manga page flip, scroll footstep, spark bell,
 *   and pentatonic sakura letter chime.
 */
class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private oscPrimary: OscillatorNode | null = null;
  private oscFifth: OscillatorNode | null = null;
  private active = false;
  private lastHoverAt = 0;
  private lastStepAt = 0;
  private sparkIdx = 0;

  private ensureContext() {
    if (this.ctx || typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    // Reusable 2-second filtered pink-ish noise buffer for wind, shoji slides & page turns
    const bufferSize = ctx.sampleRate * 2;
    const nb = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = nb.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.042;
      b2 = 0.95 * b2 + white * 0.068;
      data[i] = (b0 + b1 + b2) * 0.22;
    }

    // Soft ambient breeze bed
    const breeze = ctx.createBufferSource();
    breeze.buffer = nb;
    breeze.loop = true;

    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = "lowpass";
    breezeFilter.frequency.value = 420;

    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.12;

    breeze.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(master);
    breeze.start();

    // Ultra-gentle Japanese fifth drone
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.012;
    droneGain.connect(master);

    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.value = 146.83; // D3

    const osc2 = ctx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.value = 220.0; // A3

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 320;

    osc1.connect(padFilter);
    osc2.connect(padFilter);
    padFilter.connect(droneGain);
    osc1.start();
    osc2.start();

    this.ctx = ctx;
    this.masterGain = master;
    this.noiseBuffer = nb;
    this.oscPrimary = osc1;
    this.oscFifth = osc2;
  }

  public isEnabled() {
    return this.active;
  }

  public setEnabled(enabled: boolean) {
    this.active = enabled;
    if (enabled) this.ensureContext();
    if (!this.ctx || !this.masterGain) return;
    if (enabled && this.ctx.state === "suspended") void this.ctx.resume();

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(enabled ? 0.55 : 0.0, now + 0.3);

    // Friendly confirmation chime when user turns sound ON
    if (enabled) {
      window.setTimeout(() => this.playSpark(), 60);
    }
  }

  public setMood(mood: SkyMood) {
    if (!this.active || !this.ctx || !this.oscPrimary || !this.oscFifth) return;
    const now = this.ctx.currentTime;
    const freqMap: Record<SkyMood, [number, number]> = {
      day: [146.83, 220.0],
      sunset: [130.81, 196.0],
      night: [110.0, 164.81],
    };
    const [f1, f2] = freqMap[mood];
    this.oscPrimary.frequency.setTargetAtTime(f1, now, 0.8);
    this.oscFifth.frequency.setTargetAtTime(f2, now, 0.8);
  }

  /** Crisp Japanese hyoshigi woodblock clack for UI clicks & buttons */
  public playClick() {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(840, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.045);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  /** Subtle shamisen/paper whisper on hover (rate-limited so it never buzzes) */
  public playHover() {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const ms = performance.now();
    if (ms - this.lastHoverAt < 110) return;
    this.lastHoverAt = ms;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(988, now + 0.045);
    g.gain.setValueAtTime(0.055, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  /** Sliding wooden shoji/fusuma rattle + deep low taiko thump */
  public playDoorOpen() {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // Deep taiko anchor boom
    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(48, now + 0.42);
    sg.gain.setValueAtTime(0.32, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    sub.connect(sg);
    sg.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 0.52);

    // Filtered noise wooden slide
    if (this.noiseBuffer) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(340, now + 0.04);
      bp.frequency.linearRampToValueAtTime(760, now + 0.46);
      bp.Q.value = 1.6;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.001, now + 0.04);
      ng.gain.linearRampToValueAtTime(0.28, now + 0.14);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
      n.connect(bp);
      bp.connect(ng);
      ng.connect(this.masterGain);
      n.start(now + 0.04);
      n.stop(now + 0.55);
    }
  }

  /** Dramatic anime speed-line wind rush when passing through doors */
  public playWhoosh() {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    if (this.noiseBuffer) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(220, now);
      bp.frequency.exponentialRampToValueAtTime(2200, now + 0.24);
      bp.frequency.exponentialRampToValueAtTime(380, now + 0.52);
      bp.Q.value = 1.2;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.32, now + 0.16);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.54);
      n.connect(bp);
      bp.connect(ng);
      ng.connect(this.masterGain);
      n.start(now);
      n.stop(now + 0.56);
    }

    const tone = this.ctx.createOscillator();
    const tg = this.ctx.createGain();
    tone.type = "sine";
    tone.frequency.setValueAtTime(280, now);
    tone.frequency.exponentialRampToValueAtTime(760, now + 0.28);
    tg.gain.setValueAtTime(0.08, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    tone.connect(tg);
    tg.connect(this.masterGain);
    tone.start(now);
    tone.stop(now + 0.34);
  }

  /** Punchy manga DON! impact slam (Mess/Tidy/Stack, painting inspect, game gate) */
  public playImpact() {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const sub = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    sub.type = "triangle";
    sub.frequency.setValueAtTime(195, now);
    sub.frequency.exponentialRampToValueAtTime(52, now + 0.22);
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    sub.connect(g);
    g.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 0.3);

    const click = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    click.type = "square";
    click.frequency.setValueAtTime(420, now);
    click.frequency.exponentialRampToValueAtTime(120, now + 0.04);
    cg.gain.setValueAtTime(0.09, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    click.connect(cg);
    cg.connect(this.masterGain);
    click.start(now);
    click.stop(now + 0.06);
  }

  /** Crisp manga page-turn rustle for project switches & Mix shuffle */
  public playPaperFlip() {
    if (!this.active || !this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(1400, now);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.001, now);
    ng.gain.linearRampToValueAtTime(0.18, now + 0.03);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    n.connect(hp);
    hp.connect(ng);
    ng.connect(this.masterGain);
    n.start(now);
    n.stop(now + 0.16);
  }

  /** Soft stone/tatami scroll footstep tick (rate-limited for corridor scrolling) */
  public playStep() {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const ms = performance.now();
    if (ms - this.lastStepAt < 260) return;
    this.lastStepAt = ms;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(118 + Math.random() * 18, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.075);
    g.gain.setValueAtTime(0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  /** Rising Japanese pentatonic sparkle ping (gold sparks & sound-on confirmation) */
  public playSpark() {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const scale = [587.33, 659.25, 783.99, 880.0, 1046.5]; // D major pentatonic
    const freq = scale[this.sparkIdx % scale.length];
    this.sparkIdx += 1;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 0.12);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  /** Warm sakura pentatonic wind-chime swell for the Letter room */
  public playLetterSwell() {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [329.63, 440.0, 493.88, 659.25].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      g.gain.setValueAtTime(0.001, now + idx * 0.09);
      g.gain.linearRampToValueAtTime(0.1, now + idx * 0.09 + 0.28);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 1.45);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 1.55);
    });
  }
}

export const ambientAudio = new AmbientSoundEngine();
