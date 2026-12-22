import { useEffect, type RefObject } from 'react';
import { prefersReducedMotion } from '../pins/director';
import { gsap, ScrollTrigger } from './scroll';

/**
 * Feeds one project card. Everything visual happens in CSS from these values:
 *   --px, --py    eased cursor position, -1 to 1 (tilt, parallax, steering)
 *   --mx, --my    where the light falls, in percent
 *   --enter       0 to 1 while the card scrolls into place
 *   data-active   hovered, focused, or centred on screen on touch devices
 */
export function useCardMotion(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const card = ref.current;
    if (!card) return;
    const still = prefersReducedMotion();
    const hoverable = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const goal = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let ticking = false;

    const tick = () => {
      now.x += (goal.x - now.x) * 0.1;
      now.y += (goal.y - now.y) * 0.1;
      card.style.setProperty('--px', now.x.toFixed(3));
      card.style.setProperty('--py', now.y.toFixed(3));
      if (Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) < 0.003) {
        gsap.ticker.remove(tick);
        ticking = false;
      }
    };
    const steer = (x: number, y: number) => {
      if (still) return;
      goal.x = x;
      goal.y = y;
      if (!ticking) {
        ticking = true;
        gsap.ticker.add(tick);
      }
    };
    const activate = (on: boolean) => {
      card.dataset.active = String(on);
    };

    const onEnter = () => activate(true);
    const onMove = (event: PointerEvent) => {
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;
      card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      steer(x * 2 - 1, y * 2 - 1);
    };
    const onLeave = () => {
      activate(false);
      steer(0, 0);
    };
    const onFocus = () => activate(true);
    const onBlur = () => activate(card.matches(':hover'));

    const triggers: ScrollTrigger[] = [];
    if (!still) {
      const enter = (self: ScrollTrigger) => card.style.setProperty('--enter', self.progress.toFixed(3));
      triggers.push(
        ScrollTrigger.create({ trigger: card, start: 'top 96%', end: 'top 14%', onUpdate: enter, onRefresh: enter }),
      );
    }

    if (hoverable) {
      card.addEventListener('pointerenter', onEnter);
      card.addEventListener('pointermove', onMove);
      card.addEventListener('pointerleave', onLeave);
    } else {
      // No cursor: the scroll position plays its part.
      triggers.push(
        ScrollTrigger.create({
          trigger: card,
          start: 'top 42%',
          end: 'bottom 38%',
          onToggle: (self) => activate(self.isActive),
        }),
        ScrollTrigger.create({
          trigger: card,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: ({ progress }) => steer(Math.sin(progress * Math.PI * 2) * 0.7, progress * 1.6 - 0.8),
        }),
      );
    }
    card.addEventListener('focusin', onFocus);
    card.addEventListener('focusout', onBlur);

    return () => {
      triggers.forEach((trigger) => trigger.kill());
      gsap.ticker.remove(tick);
      card.removeEventListener('pointerenter', onEnter);
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerleave', onLeave);
      card.removeEventListener('focusin', onFocus);
      card.removeEventListener('focusout', onBlur);
    };
  }, [ref]);
}
