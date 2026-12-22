import { useEffect, type RefObject } from 'react';
import { prefersReducedMotion } from '../pins/director';
import { gsap } from './scroll';

/**
 * Letters give under the cursor the way the pins do: the closer it gets, the lighter they turn.
 * Each letter keeps the width it has at full weight, so nothing around it moves.
 */
export function usePressableLetters(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const root = ref.current;
    if (!root || !enabled) return;
    const letters = Array.from(root.querySelectorAll<HTMLElement>('.letter'));

    const fix = () => {
      const size = parseFloat(getComputedStyle(root).fontSize);
      letters.forEach((letter) => {
        letter.style.width = '';
        const weight = letter.style.getPropertyValue('--weight');
        letter.style.setProperty('--weight', '800');
        letter.style.width = `${(letter.offsetWidth / size).toFixed(4)}em`;
        if (weight) letter.style.setProperty('--weight', weight);
      });
    };
    fix();

    if (prefersReducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const weights = letters.map(() => 800);
    let centres: [number, number][] = [];
    let cursor: [number, number] | null = null;
    let running = false;

    const measure = () => {
      centres = letters.map((letter) => {
        const box = letter.getBoundingClientRect();
        return [box.left + box.width / 2, box.top + box.height / 2];
      });
    };

    const tick = () => {
      const reach = root.offsetHeight * 0.55;
      let resting = true;
      letters.forEach((letter, i) => {
        const distance = cursor ? Math.hypot(cursor[0] - centres[i][0], cursor[1] - centres[i][1]) / reach : 9;
        const target = 800 - 560 * Math.exp(-distance * distance * 2.2);
        weights[i] += (target - weights[i]) * 0.14;
        if (Math.abs(target - weights[i]) > 1) resting = false;
        letter.style.setProperty('--weight', weights[i].toFixed(0));
      });
      if (resting && !cursor) {
        gsap.ticker.remove(tick);
        running = false;
      }
    };

    const onMove = (event: PointerEvent) => {
      if (!cursor) measure();
      cursor = [event.clientX, event.clientY];
      if (!running) {
        running = true;
        gsap.ticker.add(tick);
      }
    };
    const onLeave = () => {
      cursor = null;
    };

    // Wait for the entrance to finish before the letters start listening.
    const wait = window.setTimeout(() => {
      root.addEventListener('pointermove', onMove);
      root.addEventListener('pointerleave', onLeave);
    }, 2600);

    return () => {
      window.clearTimeout(wait);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      gsap.ticker.remove(tick);
    };
  }, [ref, enabled]);
}
