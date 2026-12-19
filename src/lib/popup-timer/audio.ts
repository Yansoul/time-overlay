type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === "undefined") {
    return null;
  }
  const win = window as Window & {
    webkitAudioContext?: AudioContextCtor;
  };
  return window.AudioContext ?? win.webkitAudioContext ?? null;
}

/**
 * Pure Web Audio API chime synthesizer (zero external audio files).
 * Call `unlock()` synchronously inside the user's Pop Out gesture so the
 * AudioContext stays unlocked and can chime reliably even when the page is
 * backgrounded while floating in Picture-in-Picture.
 */
export class PopupAudioSynthesizer {
  private ctx: AudioContext | null = null;

  public isUnlocked(): boolean {
    return Boolean(this.ctx && this.ctx.state === "running");
  }

  public unlock(): boolean {
    const Ctor = getAudioContextCtor();
    if (!Ctor) {
      return false;
    }
    try {
      if (!this.ctx || this.ctx.state === "closed") {
        this.ctx = new Ctor();
      }
      if (this.ctx.state === "suspended") {
        void this.ctx.resume().catch(() => undefined);
      }
      // Schedule a silent 1-sample pulse to satisfy Safari/iOS gesture unlock.
      const buffer = this.ctx.createBuffer(1, 1, 22050);
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(this.ctx.destination);
      source.start(0);
      return this.ctx.state === "running";
    } catch {
      return false;
    }
  }

  public playCompletionChime(): boolean {
    const Ctor = getAudioContextCtor();
    if (!Ctor) {
      return false;
    }
    try {
      if (!this.ctx || this.ctx.state === "closed") {
        this.ctx = new Ctor();
      }
      if (this.ctx.state === "suspended") {
        void this.ctx.resume().catch(() => undefined);
      }

      const now = this.ctx.currentTime;
      // Two gentle bell-like intervals (C6 -> G6) with soft attack and decay.
      const notes = [
        { freq: 1046.5, start: now + 0.01, duration: 0.42, gain: 0.16 },
        { freq: 1567.98, start: now + 0.18, duration: 0.62, gain: 0.14 },
      ];

      for (const note of notes) {
        const osc = this.ctx.createOscillator();
        const overtone = this.ctx.createOscillator();
        const env = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(note.freq, note.start);

        overtone.type = "triangle";
        overtone.frequency.setValueAtTime(note.freq * 2, note.start);

        const overtoneGain = this.ctx.createGain();
        overtoneGain.gain.setValueAtTime(0.18, note.start);

        env.gain.setValueAtTime(0.0001, note.start);
        env.gain.exponentialRampToValueAtTime(note.gain, note.start + 0.025);
        env.gain.exponentialRampToValueAtTime(0.0001, note.start + note.duration);

        osc.connect(env);
        overtone.connect(overtoneGain);
        overtoneGain.connect(env);
        env.connect(this.ctx.destination);

        osc.start(note.start);
        overtone.start(note.start);
        osc.stop(note.start + note.duration + 0.04);
        overtone.stop(note.start + note.duration + 0.04);
      }

      return true;
    } catch {
      return false;
    }
  }

  public dispose(): void {
    if (this.ctx && this.ctx.state !== "closed") {
      void this.ctx.close().catch(() => undefined);
    }
    this.ctx = null;
  }
}
