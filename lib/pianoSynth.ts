/** A light piano voice for the online piano, synthesised so nothing is
 *  downloaded: a few slightly stretched partials with faster decay up high,
 *  a short hammer thump, and a release when the key comes up (unless the
 *  sustain pedal is down). Returns a release function. */

export function pianoNote(ctx: AudioContext, midi: number, out: AudioNode, velocity = 0.8): (sustain?: boolean) => void {
  const f = 440 * Math.pow(2, (midi - 69) / 12);
  const now = ctx.currentTime;
  // Higher notes ring for less time, as on a real piano.
  const ring = Math.max(1.2, 6 - (midi - 48) * 0.07);
  const voice = ctx.createGain();
  voice.gain.setValueAtTime(0.0001, now);
  voice.gain.exponentialRampToValueAtTime(0.32 * velocity, now + 0.005);
  voice.gain.exponentialRampToValueAtTime(0.12 * velocity, now + 0.25);
  voice.gain.exponentialRampToValueAtTime(0.0001, now + ring);
  // Duller attack on low notes, brighter on high ones.
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = Math.min(9000, f * 9);
  tone.connect(voice);
  voice.connect(out);

  const oscs = [
    [1, 1],
    [2.001, 0.45],
    [3.004, 0.22],
    [4.009, 0.12],
    [5.015, 0.06],
  ].map(([ratio, level]) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = f * ratio;
    g.gain.setValueAtTime(level, now);
    g.gain.exponentialRampToValueAtTime(level * 0.02, now + ring / ratio);
    osc.connect(g);
    g.connect(tone);
    osc.start(now);
    osc.stop(now + ring + 0.1);
    return osc;
  });

  // Hammer: a very short click of filtered noise.
  const len = Math.ceil(ctx.sampleRate * 0.03);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const thump = ctx.createBufferSource();
  thump.buffer = buf;
  const tf = ctx.createBiquadFilter();
  tf.type = "bandpass";
  tf.frequency.value = Math.min(3000, f * 4);
  const tg = ctx.createGain();
  tg.gain.value = 0.05 * velocity;
  thump.connect(tf);
  tf.connect(tg);
  tg.connect(out);
  thump.start(now);

  let released = false;
  return (sustain = false) => {
    if (released || sustain) return;
    released = true;
    const t = ctx.currentTime;
    voice.gain.cancelScheduledValues(t);
    voice.gain.setValueAtTime(Math.max(voice.gain.value, 0.0001), t);
    voice.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    oscs.forEach((o) => {
      try {
        o.stop(t + 0.25);
      } catch {
        // Already stopped.
      }
    });
  };
}

/** Computer-keyboard layout used by most online pianos: the bottom letter
 *  row plays the lower octave (white keys Z X C V B N M, black S D G H J),
 *  the top row the upper octave (Q W E R T Y U I O P, black 2 3 5 6 7 9 0).
 *  Values are semitones above the lowest C on screen. */
export const KEY_MAP: Record<string, number> = {
  z: 0, s: 1, x: 2, d: 3, c: 4, v: 5, g: 6, b: 7, h: 8, n: 9, j: 10, m: 11, ",": 12, l: 13, ".": 14, ";": 15, "/": 16,
  q: 12, "2": 13, w: 14, "3": 15, e: 16, r: 17, "5": 18, t: 19, "6": 20, y: 21, "7": 22, u: 23, i: 24, "9": 25, o: 26, "0": 27, p: 28, "[": 29, "=": 30, "]": 31,
};

/** The key label shown on screen for a semitone offset (first match). */
export const LABEL_FOR: Record<number, string> = Object.entries(KEY_MAP).reduce(
  (acc, [k, v]) => (acc[v] === undefined ? { ...acc, [v]: k.toUpperCase() } : acc),
  {} as Record<number, string>,
);

const NAMES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
export const midiLabel = (midi: number) => `${NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;
export const isBlack = (midi: number) => [1, 3, 6, 8, 10].includes(midi % 12);
