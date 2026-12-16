/** Synthesised drum voices on the Web Audio clock — no samples to download.
 *  Each voice is the classic analog-drum-machine recipe: a pitch-swept sine
 *  for kicks and toms, filtered noise for snares, claps and hats, detuned
 *  squares for the cowbell. All scheduled at an exact time. */

let noise: AudioBuffer | null = null;

function noiseBuffer(ctx: AudioContext) {
  if (noise && noise.sampleRate === ctx.sampleRate) return noise;
  const length = ctx.sampleRate;
  noise = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  return noise;
}

function envelope(ctx: AudioContext, out: AudioNode, at: number, peak: number, decay: number) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  g.connect(out);
  return g;
}

function noiseHit(ctx: AudioContext, out: AudioNode, at: number, opts: { type: BiquadFilterType; freq: number; q?: number; peak: number; decay: number }) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = opts.type;
  filter.frequency.value = opts.freq;
  filter.Q.value = opts.q ?? 0.8;
  src.connect(filter);
  filter.connect(envelope(ctx, out, at, opts.peak, opts.decay));
  src.start(at);
  src.stop(at + opts.decay + 0.05);
}

function sweep(ctx: AudioContext, out: AudioNode, at: number, from: number, to: number, time: number, peak: number, decay: number, type: OscillatorType = "sine") {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + time);
  osc.connect(envelope(ctx, out, at, peak, decay));
  osc.start(at);
  osc.stop(at + decay + 0.05);
}

export function playDrum(ctx: AudioContext, id: string, at: number, out: AudioNode = ctx.destination) {
  switch (id) {
    case "kick":
      sweep(ctx, out, at, 150, 45, 0.12, 0.9, 0.42);
      break;
    case "snare":
      noiseHit(ctx, out, at, { type: "highpass", freq: 1500, peak: 0.45, decay: 0.18 });
      sweep(ctx, out, at, 220, 160, 0.05, 0.25, 0.1, "triangle");
      break;
    case "clap":
      [0, 0.012, 0.024].forEach((d, i) => noiseHit(ctx, out, at + d, { type: "bandpass", freq: 1200, q: 1.2, peak: 0.35, decay: i === 2 ? 0.2 : 0.03 }));
      break;
    case "rim":
      sweep(ctx, out, at, 1700, 1600, 0.01, 0.3, 0.04, "square");
      noiseHit(ctx, out, at, { type: "bandpass", freq: 2500, q: 3, peak: 0.15, decay: 0.03 });
      break;
    case "hat":
      noiseHit(ctx, out, at, { type: "highpass", freq: 7500, peak: 0.22, decay: 0.05 });
      break;
    case "open":
      noiseHit(ctx, out, at, { type: "highpass", freq: 7000, peak: 0.2, decay: 0.32 });
      break;
    case "tomLow":
      sweep(ctx, out, at, 130, 90, 0.2, 0.6, 0.35);
      break;
    case "tomHigh":
      sweep(ctx, out, at, 220, 160, 0.18, 0.55, 0.3);
      break;
    case "cowbell": {
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 800;
      filter.Q.value = 1;
      filter.connect(envelope(ctx, out, at, 0.25, 0.35));
      [540, 800].forEach((f) => {
        const osc = ctx.createOscillator();
        osc.type = "square";
        osc.frequency.value = f;
        osc.connect(filter);
        osc.start(at);
        osc.stop(at + 0.4);
      });
      break;
    }
  }
}
