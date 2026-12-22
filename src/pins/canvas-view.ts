import type { PinLayout } from './layout';
import { RAMP_SIZE, type Ramp } from './ramps';
import type { PinSimulation } from './simulation';
import type { Pose, PinView } from './view';

const CAMERA_DISTANCE = 6;
const PIN_LENGTH = 0.46;
const TONES = 32;

const css = (r: number, g: number, b: number, light: number) => {
  // Same trick as the WebGL material: shade towards red so yellows never turn olive.
  const red = Math.pow(light, 0.62) * r * 255;
  const green = Math.pow(light, 1.25) * g * 255;
  const blue = Math.pow(light, 1.3) * b * 255;
  return `rgb(${red | 0},${green | 0},${blue | 0})`;
};

/**
 * The same sculpture without WebGL, for browsers that lack it and machines that render it in
 * software. Every frame it paints one shaded pin per colour into a small sprite sheet, then
 * stamps thousands of them back to front. No cast shadows, but the same shapes and reactions.
 */
export class CanvasPinView implements PinView {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly sheet = document.createElement('canvas');
  private readonly brush: CanvasRenderingContext2D;
  private readonly layout: PinLayout;
  private readonly order: Uint16Array;
  private readonly depth: Float32Array;
  private ratio = 1;
  private pose: Pose | null = null;
  private m = [1, 0, 0, 0, 1, 0, 0, 0, 1];

  constructor(canvas: HTMLCanvasElement, layout: PinLayout) {
    const ctx = canvas.getContext('2d');
    const brush = this.sheet.getContext('2d');
    if (!ctx || !brush) throw new Error('Canvas is not available');
    this.canvas = canvas;
    this.ctx = ctx;
    this.brush = brush;
    this.layout = layout;
    this.order = Uint16Array.from({ length: layout.count }, (_, i) => i);
    this.depth = new Float32Array(layout.count);
  }

  resize(width: number, height: number, pixelRatio: number) {
    this.ratio = pixelRatio;
    this.canvas.width = Math.round(width * pixelRatio);
    this.canvas.height = Math.round(height * pixelRatio);
  }

  render(sim: PinSimulation, pose: Pose, ramp: Ramp) {
    const { ctx, layout, order, depth, ratio } = this;
    this.pose = pose;
    const m = (this.m = rotation(pose));
    const radius = pose.radius * ratio;
    const centerX = pose.x * ratio;
    const centerY = pose.y * ratio;

    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.shadow(centerX, centerY, radius, ramp);

    for (let i = 0; i < layout.count; i++) {
      depth[i] = m[6] * sim.x[i] + m[7] * (sim.height[i] * pose.amp + sim.lift[i]) + m[8] * sim.z[i];
    }
    order.sort((a, b) => depth[a] - depth[b]);

    // All pins are parallel, so one sprite per tone is enough.
    const size = layout.pinRadius * radius;
    const reach = PIN_LENGTH * radius * Math.min(1, pose.amp * 6);
    const footX = -m[1] * reach;
    const footY = m[4] * reach;
    const cell = this.paint(ramp, size, footX, footY);

    for (const i of order) {
      const x = sim.x[i];
      const z = sim.z[i];
      const y = sim.height[i] * pose.amp + sim.lift[i];
      const k = CAMERA_DISTANCE / (CAMERA_DISTANCE - depth[i]);
      const tone = Math.max(0, Math.min(TONES - 1, Math.round(sim.height[i] * (TONES - 1))));
      ctx.drawImage(
        this.sheet,
        tone * cell.width,
        0,
        cell.width,
        cell.height,
        centerX + (m[0] * x + m[1] * y + m[2] * z) * radius * k - cell.x * k,
        centerY - (m[3] * x + m[4] * y + m[5] * z) * radius * k - cell.y * k,
        cell.width * k,
        cell.height * k,
      );
    }
  }

  /** One pin per tone: a shaft that falls into shade and a lit, domed head. */
  private paint(ramp: Ramp, size: number, footX: number, footY: number) {
    const { sheet, brush } = this;
    const pad = Math.ceil(size + 2);
    const width = Math.ceil(Math.abs(footX) + pad * 2);
    const height = Math.ceil(Math.abs(footY) + pad * 2);
    const x = pad + Math.max(0, -footX);
    const y = pad + Math.max(0, -footY);
    if (sheet.width < width * TONES || sheet.height < height) {
      sheet.width = width * TONES + 64;
      sheet.height = height + 16;
    } else {
      brush.clearRect(0, 0, sheet.width, sheet.height);
    }
    brush.lineCap = 'round';
    brush.lineWidth = size * 2;

    for (let tone = 0; tone < TONES; tone++) {
      const at = Math.round((tone / (TONES - 1)) * (RAMP_SIZE - 1)) * 3;
      const [r, g, b] = [ramp.srgb[at], ramp.srgb[at + 1], ramp.srgb[at + 2]];
      const left = tone * width + x;

      const shaft = brush.createLinearGradient(left, y, left + footX, y + footY);
      shaft.addColorStop(0, css(r, g, b, 0.62));
      shaft.addColorStop(0.45, css(r, g, b, 0.3));
      shaft.addColorStop(1, css(r, g, b, 0.08));
      brush.strokeStyle = shaft;
      brush.beginPath();
      brush.moveTo(left + footX, y + footY);
      brush.lineTo(left, y);
      brush.stroke();

      const head = brush.createRadialGradient(left - size * 0.35, y - size * 0.4, size * 0.05, left, y, size * 1.05);
      head.addColorStop(0, css(Math.min(1, r * 1.1 + 0.2), Math.min(1, g * 1.1 + 0.2), Math.min(1, b * 1.1 + 0.2), 1));
      head.addColorStop(0.35, css(r, g, b, 1));
      head.addColorStop(1, css(r, g, b, 0.58));
      brush.fillStyle = head;
      brush.beginPath();
      brush.arc(left, y, size, 0, Math.PI * 2);
      brush.fill();
    }
    return { width, height, x, y };
  }

  private shadow(x: number, y: number, radius: number, ramp: Ramp) {
    const { ctx } = this;
    const [r, g, b, a] = ramp.shadow;
    const color = `${(r * 255) | 0},${(g * 255) | 0},${(b * 255) | 0}`;
    ctx.save();
    ctx.translate(x + radius * 0.5, y + radius * 0.66);
    ctx.scale(1, 0.84);
    const fill = ctx.createRadialGradient(0, 0, radius * 0.4, 0, 0, radius * 1.15);
    fill.addColorStop(0, `rgba(${color},${a})`);
    fill.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = fill;
    ctx.fillRect(-radius * 1.3, -radius * 1.3, radius * 2.6, radius * 2.6);
    ctx.restore();
  }

  locate(x: number, y: number) {
    const { pose, m } = this;
    if (!pose) return null;
    const level = pose.amp * 0.4;
    const u = (x - pose.x) / pose.radius - m[1] * level;
    const v = -(y - pose.y) / pose.radius - m[4] * level;
    const det = m[0] * m[5] - m[2] * m[3];
    if (Math.abs(det) < 1e-4) return null;
    return { x: (u * m[5] - m[2] * v) / det, z: (m[0] * v - u * m[3]) / det };
  }

  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  simplify() {}

  dispose() {
    this.clear();
    this.sheet.width = this.sheet.height = 0;
  }
}

/** Rows of the rotation matrix for roll · yaw · tilt, matching the WebGL view. */
function rotation({ tilt, yaw, roll }: Pose) {
  const [ct, st] = [Math.cos(tilt), Math.sin(tilt)];
  const [cy, sy] = [Math.cos(yaw), Math.sin(yaw)];
  const [cr, sr] = [Math.cos(roll), Math.sin(roll)];
  return [
    cr * cy, st * sy * cr - ct * sr, ct * sy * cr + st * sr,
    sr * cy, st * sy * sr + ct * cr, ct * sy * sr - st * cr,
    -sy, st * cy, ct * cy,
  ];
}
