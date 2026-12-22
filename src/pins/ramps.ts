/**
 * Height → colour. Each ramp is a small colormap, the way a heatmap reads values.
 * Stored twice: linear light for WebGL, plain sRGB for the 2D fallback. `shadow` tints
 * the shadow the sculpture drops on the page, so it always belongs to the backdrop.
 */
type Stop = [position: number, hex: string];
type Rgba = [number, number, number, number];

export const RAMP_SIZE = 64;

export type RampName = 'heat' | 'ember' | 'terrace' | 'ink';

const RAMP_SPECS: Record<RampName, { stops: Stop[]; shadow: Rgba }> = {
  // Hero and About: the full ramp, plum in the valleys, bright marigold on the peaks.
  heat: {
    stops: [
      [0, '#5b1138'],
      [0.22, '#9c1b33'],
      [0.45, '#e2401f'],
      [0.72, '#ff9d14'],
      [1, '#ffd257'],
    ],
    shadow: [0.133, 0.063, 0.122, 0.34],
  },
  // Skills: a quiet plum board so the logo is the only thing glowing.
  ember: {
    stops: [
      [0, '#4a2040'],
      [0.3, '#8a1f38'],
      [0.6, '#f0561f'],
      [0.85, '#ffa616'],
      [1, '#ffcf4f'],
    ],
    shadow: [0.03, 0.005, 0.03, 0.62],
  },
  // Education: each terrace steps up the ramp.
  terrace: {
    stops: [
      [0, '#5a0f22'],
      [0.28, '#b3242a'],
      [0.52, '#ef5222'],
      [0.76, '#ffa416'],
      [1, '#ffdf86'],
    ],
    shadow: [0.17, 0.01, 0.05, 0.5],
  },
  // Contact: tone on tone with the marigold page, the symbol in deep plum.
  ink: {
    stops: [
      [0, '#ffb31c'],
      [0.3, '#ff8f0f'],
      [0.55, '#e2401f'],
      [0.8, '#7d1535'],
      [1, '#3a0f2c'],
    ],
    shadow: [0.6, 0.18, 0.02, 0.42],
  },
};

export interface Ramp {
  linear: Float32Array;
  srgb: Float32Array;
  shadow: Rgba;
}

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));

function parse(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function build({ stops, shadow }: { stops: Stop[]; shadow: Rgba }): Ramp {
  const linear = new Float32Array(RAMP_SIZE * 3);
  const srgb = new Float32Array(RAMP_SIZE * 3);
  for (let i = 0; i < RAMP_SIZE; i++) {
    const t = i / (RAMP_SIZE - 1);
    let s = 0;
    while (s < stops.length - 2 && t > stops[s + 1][0]) s++;
    const [p0, c0] = stops[s];
    const [p1, c1] = stops[s + 1];
    const f = Math.min(1, Math.max(0, (t - p0) / (p1 - p0)));
    const a = parse(c0);
    const b = parse(c1);
    for (let k = 0; k < 3; k++) {
      const value = a[k] + (b[k] - a[k]) * f;
      srgb[i * 3 + k] = value;
      linear[i * 3 + k] = toLinear(value);
    }
  }
  return { linear, srgb, shadow };
}

export const RAMPS = Object.fromEntries(
  Object.entries(RAMP_SPECS).map(([name, spec]) => [name, build(spec)]),
) as Record<RampName, Ramp>;

export function createRamp(name: RampName): Ramp {
  const { linear, srgb, shadow } = RAMPS[name];
  return { linear: linear.slice(), srgb: srgb.slice(), shadow: [...shadow] };
}

/** Eases a live ramp towards a named one. */
export function easeRamp(live: Ramp, name: RampName, amount: number) {
  const target = RAMPS[name];
  for (let i = 0; i < live.linear.length; i++) {
    live.linear[i] += (target.linear[i] - live.linear[i]) * amount;
    live.srgb[i] += (target.srgb[i] - live.srgb[i]) * amount;
  }
  for (let i = 0; i < 4; i++) live.shadow[i] += (target.shadow[i] - live.shadow[i]) * amount;
}
