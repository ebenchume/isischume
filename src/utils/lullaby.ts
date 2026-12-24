/**
 * Delicate synthesized music-box lullaby (no external audio files needed, works 100% offline).
 * Plays softly using the Web Audio API until stopped by the user.
 */
class LullabyPlayer {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private step = 0;
  private running = false;

  // Gentle music-box notes (Hz) inspired by a classic cradle melody in C major
  private readonly melody: Array<{ freq: number; beats: number }> = [
    { freq: 329.63, beats: 1 }, // E4
    { freq: 329.63, beats: 1 }, // E4
    { freq: 392.0, beats: 2 },  // G4
    { freq: 329.63, beats: 1 }, // E4
    { freq: 329.63, beats: 1 }, // E4
    { freq: 392.0, beats: 2 },  // G4
    { freq: 329.63, beats: 0.75 },
    { freq: 392.0, beats: 0.75 },
    { freq: 523.25, beats: 1.5 }, // C5
    { freq: 493.88, beats: 1 },   // B4
    { freq: 440.0, beats: 1.5 },  // A4
    { freq: 392.0, beats: 1.5 },  // G4
    { freq: 293.66, beats: 1 },   // D4
    { freq: 329.63, beats: 1 },   // E4
    { freq: 349.23, beats: 1.5 }, // F4
    { freq: 293.66, beats: 1.5 }, // D4
    { freq: 293.66, beats: 1 },
    { freq: 349.23, beats: 1 },
    { freq: 493.88, beats: 1.5 },
    { freq: 440.0, beats: 1 },
    { freq: 392.0, beats: 1.5 },
    { freq: 329.63, beats: 1.5 },
    { freq: 261.63, beats: 2.5 }, // C4
  ];

  start(): boolean {
    if (this.running) return true;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.running = true;
      this.step = 0;
      this.scheduleNext();
      return true;
    } catch {
      return false;
    }
  }

  private playNote(freq: number, durationSec: number) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.8, durationSec * 1.4));

    overGain.gain.setValueAtTime(0.0001, now);
    overGain.gain.linearRampToValueAtTime(0.022, now + 0.015);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.5, durationSec * 0.9));

    osc.connect(gain);
    overtone.connect(overGain);
    gain.connect(this.ctx.destination);
    overGain.connect(this.ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + Math.max(0.9, durationSec * 1.5));
    overtone.stop(now + Math.max(0.6, durationSec));
  }

  private scheduleNext() {
    if (!this.running) return;
    const note = this.melody[this.step % this.melody.length];
    const beatMs = 480;
    const durationSec = (note.beats * beatMs) / 1000;
    this.playNote(note.freq, durationSec);
    this.step += 1;
    this.timer = window.setTimeout(() => this.scheduleNext(), note.beats * beatMs);
  }

  stop() {
    this.running = false;
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const lullabyPlayer = new LullabyPlayer();
