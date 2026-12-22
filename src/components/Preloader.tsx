import { useEffect, useRef, useState } from 'react';
import { gsap } from '../motion/scroll';
import { introSpot, pins, prefersReducedMotion } from '../pins/director';
import { getLayout, loadTypeface } from '../pins/quality';
import { RAMP_SIZE, RAMPS } from '../pins/ramps';
import { getRelief, type Relief } from '../pins/reliefs';

/** Open the site after this long, whatever state the 3D is in. */
const PATIENCE = 4500;
/** Fastest fill, in progress per second. Keeps a quick load from flashing by. */
const PACE = 0.95;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Places the sculpture's pins one by one, seen from above. The dots share position, size and
 * colour with the real pins underneath, so when loading ends the flat drawing gains depth.
 */
export function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const label = useRef<HTMLParagraphElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const overlay = root.current;
    const surface = canvas.current;
    const ctx = surface?.getContext('2d');
    if (!overlay || !surface) return;

    const layout = getLayout();
    const shades = Array.from({ length: RAMP_SIZE }, (_, i) => {
      const [r, g, b] = RAMPS.heat.srgb.slice(i * 3, i * 3 + 3);
      return `rgb(${(r * 255) | 0},${(g * 255) | 0},${(b * 255) | 0})`;
    });
    const still = prefersReducedMotion();
    const started = performance.now();
    let last = started;
    let shown = 0;
    let relief: Relief | null = null;
    let frame = 0;
    let alive = true;

    loadTypeface().then(() => {
      relief = getRelief('msa');
    });

    const draw = (progress: number) => {
      if (!ctx) return;
      const { clientWidth: width, clientHeight: height } = surface;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (surface.width !== Math.round(width * ratio)) {
        surface.width = Math.round(width * ratio);
        surface.height = Math.round(height * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const spot = introSpot(width, height);
      const size = layout.pinRadius * spot.radius;
      const growing = layout.count * 0.1;
      const front = progress * (layout.count + growing);
      for (let i = 0; i < layout.count && i < front; i++) {
        const x = layout.disc[i * 2];
        const z = layout.disc[i * 2 + 1];
        const height01 = relief ? relief.sample(x, z, 0) : 0;
        ctx.fillStyle = shades[Math.round(height01 * (RAMP_SIZE - 1))];
        ctx.beginPath();
        ctx.arc(spot.x + x * spot.radius, spot.y + z * spot.radius, size * clamp01((front - i) / growing), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const leave = () => {
      onDone();
      gsap.to(overlay, {
        backgroundColor: 'rgba(198, 210, 217, 0)',
        duration: still ? 0.2 : 0.01,
        onComplete: () => overlay.style.setProperty('pointer-events', 'none'),
      });
      gsap.to([surface, label.current], {
        opacity: 0,
        duration: still ? 0.2 : 0.4,
        ease: 'power1.out',
        onComplete: () => alive && setGone(true),
      });
    };

    const tick = () => {
      const now = performance.now();
      const goal = now - started > PATIENCE ? 1 : pins.loaded;
      shown = Math.min(goal, shown + ((now - last) / 1000) * (still ? 3 : PACE));
      last = now;
      draw(shown);
      const percent = Math.round(shown * 100);
      if (label.current) label.current.textContent = `${percent}%`;
      overlay.setAttribute('aria-valuenow', String(percent));
      if (shown >= 1) leave();
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
    };
  }, [onDone]);

  if (gone) return null;

  return (
    <div
      ref={root}
      className="preloader"
      role="progressbar"
      aria-label="Loading portfolio"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    >
      <canvas ref={canvas} aria-hidden="true" />
      <p ref={label} className="display" aria-hidden="true">
        0%
      </p>
    </div>
  );
}
