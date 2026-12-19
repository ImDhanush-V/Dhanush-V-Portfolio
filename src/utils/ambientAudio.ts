"use client";

import type { SkyMood } from "@/src/data/types";

/**
 * Opt-in Web Audio gentle ambient breeze + waterfall texture (never autoplays).
 */
class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscPrimary: OscillatorNode | null = null;
  private oscFifth: OscillatorNode | null = null;
  private active = false;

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

    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.042;
      b2 = 0.950 * b2 + white * 0.068;
      data[i] = (b0 + b1 + b2) * 0.14;
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;

    const waterfallFilter = ctx.createBiquadFilter();
    waterfallFilter.type = "lowpass";
    waterfallFilter.frequency.value = 460;

    const waterfallGain = ctx.createGain();
    waterfallGain.gain.value = 0.25;

    noiseSrc.connect(waterfallFilter);
    waterfallFilter.connect(waterfallGain);
    waterfallGain.connect(master);
    noiseSrc.start();

    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.015;
    droneGain.connect(master);

    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.value = 146.83;

    const osc2 = ctx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.value = 220.0;

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 340;

    osc1.connect(padFilter);
    osc2.connect(padFilter);
    padFilter.connect(droneGain);
    osc1.start();
    osc2.start();

    this.ctx = ctx;
    this.masterGain = master;
    this.oscPrimary = osc1;
    this.oscFifth = osc2;
  }

  public setEnabled(enabled: boolean) {
    this.active = enabled;
    if (enabled) this.ensureContext();
    if (!this.ctx || !this.masterGain) return;
    if (enabled && this.ctx.state === "suspended") void this.ctx.resume();

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(enabled ? 0.35 : 0.0, now + 0.45);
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

  public playClick() {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.06);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playDoorOpen() {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(88, now + 0.35);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  public playWhoosh() {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.28);
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.34);
  }

  public playLetterSwell() {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [329.63, 415.3, 493.88].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      g.gain.setValueAtTime(0.001, now + idx * 0.08);
      g.gain.linearRampToValueAtTime(0.06, now + idx * 0.08 + 0.35);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 1.4);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 1.5);
    });
  }
}

export const ambientAudio = new AmbientSoundEngine();
