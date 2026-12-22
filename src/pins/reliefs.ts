import { GLYPHS, type GlyphName } from '../data/glyphs';

/** A relief answers one question: how high should a pin at (x, z) stand right now? */
export interface Relief {
  sample(x: number, z: number, time: number): number;
}

const RASTER = 128;
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (v: number) => v * v * (3 - 2 * v);

/** Draws a shape to a small bitmap and reads it back as a height map. */
function raster(draw: (ctx: CanvasRenderingContext2D, size: number) => void): Relief {
  const scale = 3;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = RASTER * scale;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const map = new Float32Array(RASTER * RASTER);

  if (ctx) {
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#fff';
    draw(ctx, canvas.width);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    for (let y = 0; y < RASTER; y++) {
      for (let x = 0; x < RASTER; x++) {
        let sum = 0;
        for (let j = 0; j < scale; j++) {
          for (let i = 0; i < scale; i++) sum += pixels[((y * scale + j) * canvas.width + x * scale + i) * 4 + 3];
        }
        map[y * RASTER + x] = sum / (scale * scale * 255);
      }
    }
  }

  return {
    sample(x, z) {
      const u = (x * 0.5 + 0.5) * RASTER - 0.5;
      const v = (z * 0.5 + 0.5) * RASTER - 0.5;
      const x0 = Math.floor(u);
      const y0 = Math.floor(v);
      if (x0 < 0 || y0 < 0 || x0 >= RASTER - 1 || y0 >= RASTER - 1) return 0;
      const fx = u - x0;
      const fy = v - y0;
      const at = y0 * RASTER + x0;
      const top = map[at] + (map[at + 1] - map[at]) * fx;
      const bottom = map[at + RASTER] + (map[at + RASTER + 1] - map[at + RASTER]) * fx;
      return top + (bottom - top) * fy;
    },
  };
}

/** Text set in the site typeface, fitted to a width (in disc radii). */
function text(value: string, width: number, maxHeight = 1.1): Relief {
  return raster((ctx, size) => {
    const family = '800 100px "Anek Latin", system-ui, sans-serif';
    ctx.font = family;
    const box = ctx.measureText(value);
    const h = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent || 70;
    const k = Math.min((width * size) / 2 / box.width, (maxHeight * size) / 2 / h);
    ctx.translate(size / 2, size / 2);
    ctx.scale(k, k);
    ctx.textAlign = 'center';
    ctx.fillText(value, 0, (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2);
  });
}

function glyph(name: GlyphName, width = 1.28): Relief {
  return raster((ctx, size) => {
    const k = (width * size) / 2 / 24;
    ctx.translate(size / 2 - 12 * k, size / 2 - 12 * k);
    ctx.scale(k, k);
    ctx.fill(new Path2D(GLYPHS[name]));
  });
}

function stroke(path: string, weight: number, width = 1.2): Relief {
  return raster((ctx, size) => {
    const k = (width * size) / 2 / 24;
    ctx.translate(size / 2 - 12 * k, size / 2 - 12 * k);
    ctx.scale(k, k);
    ctx.lineWidth = weight;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.stroke(new Path2D(path));
  });
}

/** A slow, five-armed swell. Radially symmetric, so the spiral of the disc shows through. */
const bloom: Relief = {
  sample(x, z, time) {
    const r = Math.sqrt(x * x + z * z);
    const a = Math.atan2(z, x);
    const swirl = 0.5 + 0.5 * Math.sin(a * 5 + r * 7.5 - time * 0.55);
    const rings = 0.5 + 0.5 * Math.sin(r * 11 - time * 1.1);
    const body = Math.pow(swirl, 1.5) * smooth(clamp01((r - 0.12) / 0.35)) * 0.78 + rings * 0.2;
    const core = Math.exp(-r * r * 26) * 0.92;
    return Math.max(body * smooth(clamp01((1.06 - r) / 0.3)), core);
  },
};

const flat: Relief = { sample: () => 0 };

/** Four circular terraces that lift one after another, driven by `terraces.level` (0 to 4). */
export const terraces = {
  level: 4,
  sample(x: number, z: number) {
    const r = Math.sqrt(x * x + z * z);
    let height = 0;
    for (let i = 0; i < 4; i++) {
      const lifted = clamp01(terraces.level - i);
      if (lifted === 0) break;
      height += clamp01((0.985 - i * 0.235 - r) * 40) * smooth(lifted) * 0.25;
    }
    return height;
  },
};

const builders = {
  flat: () => flat,
  bloom: () => bloom,
  terraces: () => terraces,
  msa: () => text('MSA', 1.62, 0.9),
  question: () => text('?', 1.2, 1.32),
  code: () => text('</>', 1.46, 1),
  at: () => text('@', 1.3, 1.3),
  check: () => stroke('M3.4 12.8 L9.4 18.6 L20.8 5.6', 4.4, 1.2),
  html5: () => glyph('html5', 1.34),
  css3: () => glyph('css3', 1.34),
  javascript: () => glyph('javascript', 1.24),
  react: () => glyph('react', 1.5),
  typescript: () => glyph('typescript', 1.24),
  tailwind: () => glyph('tailwind', 1.5),
  python: () => glyph('python', 1.36),
  fastapi: () => glyph('fastapi', 1.36),
  git: () => glyph('git', 1.42),
  github: () => glyph('github', 1.4),
  vscode: () => glyph('vscode', 1.32),
    openai: () => glyph('openai', 1.4),
  claude: () => glyph('claude', 1.4),
  gemini: () => glyph('gemini', 1.42),
  copilot: () => glyph('copilot', 1.42),
  cursor: () => glyph('cursor', 1.36),
  linkedin: () => glyph('linkedin', 1.18),
  instagram: () => glyph('instagram', 1.22),
};

export type ReliefName = keyof typeof builders;

const cache = new Map<ReliefName, Relief>();

/** Reliefs are built the first time they are needed, then kept. */
export function getRelief(name: ReliefName): Relief {
  let relief = cache.get(name);
  if (!relief) {
    relief = builders[name]();
    cache.set(name, relief);
  }
  return relief;
}
