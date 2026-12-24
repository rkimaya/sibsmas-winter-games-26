/**
 * WebAudio-generated game-show sounds. No audio files, no autoplay:
 * the AudioContext is created lazily on the first play call (which in
 * practice follows a host click, satisfying browser autoplay policies).
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;

export function setMuted(m: boolean): void {
  muted = m;
}

export function isMuted(): boolean {
  return muted;
}

function ensureContext(): AudioContext | null {
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.55;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

interface ToneOpts {
  type?: OscillatorType;
  gain?: number;
  /** exponential decay time constant-ish; total length in seconds */
  decay?: number;
  slideTo?: number;
}

function tone(freq: number, delay: number, opts: ToneOpts = {}): void {
  if (!ctx || !master) return;
  const { type = 'sine', gain = 0.5, decay = 0.6, slideTo } = opts;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + decay);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + decay + 0.05);
}

/** Short filtered noise burst — claps / sparkle texture. */
function noiseBurst(delay: number, duration: number, gain: number, freq: number): void {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 0.8;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

function play(fn: () => void): void {
  if (muted) return;
  try {
    if (!ensureContext()) return;
    fn();
  } catch {
    /* sound is decoration — never break the show */
  }
}

/** Bright service-bell ding with shimmering harmonics. */
export function playBell(): void {
  play(() => {
    tone(1567.98, 0, { gain: 0.5, decay: 1.1 }); // G6
    tone(2093.0, 0, { gain: 0.22, decay: 0.7 }); // C7
    tone(3135.96, 0, { gain: 0.1, decay: 0.45 }); // G7
  });
}

/** Low game-show wrong-answer buzz. */
export function playBuzzer(): void {
  play(() => {
    tone(138, 0, { type: 'sawtooth', gain: 0.32, decay: 0.55, slideTo: 116 });
    tone(69, 0, { type: 'square', gain: 0.18, decay: 0.55, slideTo: 58 });
  });
}

/** Magical rising arpeggio with a sparkle tail. */
export function playChime(): void {
  play(() => {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((f, i) => tone(f, i * 0.09, { gain: 0.34, decay: 0.9 }));
    tone(2093.0, notes.length * 0.09, { gain: 0.16, decay: 1.2 });
    noiseBurst(0.35, 0.5, 0.03, 7000);
  });
}

/** Celebratory bell fanfare with applause-ish claps. */
export function playFanfare(): void {
  play(() => {
    const melody: [number, number][] = [
      [523.25, 0], [523.25, 0.16], [523.25, 0.32], [659.25, 0.48],
      [783.99, 0.72], [1046.5, 0.96], [783.99, 1.28], [1046.5, 1.44],
    ];
    for (const [f, d] of melody) {
      tone(f, d, { type: 'triangle', gain: 0.45, decay: 0.55 });
      tone(f * 2, d, { gain: 0.14, decay: 0.4 });
    }
    // Final chord
    [523.25, 659.25, 783.99, 1046.5].forEach((f) =>
      tone(f, 1.76, { type: 'triangle', gain: 0.32, decay: 1.4 }),
    );
    // Applause: scattered claps swelling then fading
    for (let i = 0; i < 42; i += 1) {
      const d = 0.15 + Math.random() * 2.4;
      const swell = Math.sin((d / 2.7) * Math.PI);
      noiseBurst(d, 0.07, 0.05 + 0.11 * swell * Math.random(), 1400 + Math.random() * 1600);
    }
  });
}

/** Short, soft UI click. */
export function playClick(): void {
  play(() => {
    tone(880, 0, { type: 'triangle', gain: 0.16, decay: 0.09, slideTo: 660 });
  });
}
