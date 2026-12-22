import { useEffect, useRef, useState } from 'react';
import { CanvasPinView } from '../pins/canvas-view';
import { pins } from '../pins/director';
import { getLayout, getQuality, loadTypeface } from '../pins/quality';
import { getRelief } from '../pins/reliefs';
import { PinSimulation } from '../pins/simulation';
import type { PinView } from '../pins/view';

/**
 * One fixed canvas behind the content. It never takes pointer events, so it cannot block the page.
 * If WebGL is missing, lost, or too slow for the machine, the canvas is swapped for the 2D version.
 */
export function PinCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let alive = true;
    let view: PinView | null = null;
    let observer: ResizeObserver | null = null;

    const useFlat = () => alive && setFlat(true);
    const onLost = (event: Event) => {
      event.preventDefault();
      useFlat();
    };
    canvas.addEventListener('webglcontextlost', onLost);

    const mount = async () => {
      await loadTypeface();
      if (!alive) return;
      pins.loaded = Math.max(pins.loaded, 0.3);

      const quality = getQuality();
      const layout = getLayout();
      const sim = new PinSimulation(layout, getRelief('msa'));
      sim.settle(0);

      if (flat) {
        view = new CanvasPinView(canvas, layout);
      } else {
        const { WebGLPinView } = await import('../pins/webgl-view');
        if (!alive) return;
        pins.loaded = 0.6;
        const webgl = new WebGLPinView(canvas, layout, quality);
        view = webgl;
        await webgl.warm();
        if (!alive) return;
        pins.loaded = 0.85;
      }

      const measure = () =>
        [
          canvas.clientWidth,
          canvas.clientHeight,
          Math.min(window.devicePixelRatio || 1, flat ? 1.5 : quality.maxPixelRatio),
        ] as const;

      pins.start(view, sim, measure(), flat ? null : useFlat);
      observer = new ResizeObserver(() => pins.resize(...measure()));
      observer.observe(canvas);
    };

    mount().catch(() => {
      if (!flat) useFlat();
      else pins.loaded = 1;
    });

    return () => {
      alive = false;
      canvas.removeEventListener('webglcontextlost', onLost);
      observer?.disconnect();
      pins.stop();
      view?.dispose();
    };
  }, [flat]);

  return (
    <canvas
      key={flat ? 'flat' : 'webgl'}
      ref={ref}
      className="pin-canvas"
      role="img"
      aria-label="Interactive sculpture made of thousands of coloured pins. It takes a new shape in every section."
    />
  );
}
