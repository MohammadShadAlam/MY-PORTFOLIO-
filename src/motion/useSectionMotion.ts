import { useEffect, type RefObject } from 'react';
import { gsap, ScrollTrigger, SplitText } from './scroll';

/**
 * Shared reveals for a section.
 *   data-rise   headings: letters stand up like pins
 *   data-settle copy and controls: a short lift into place
 *
 * Hidden states are only ever set from here, so content stays visible if motion is
 * reduced or scripts stop early.
 */
export function useSectionMotion(
  scope: RefObject<HTMLElement | null>,
  extra?: (root: HTMLElement) => void | (() => void),
) {
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const media = gsap.matchMedia();
    let alive = true;

    const setup = () => {
      if (!alive) return;
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const splits: SplitText[] = [];

        root.querySelectorAll<HTMLElement>('[data-rise]').forEach((title) => {
          const split = SplitText.create(title, { type: 'words,chars' });
          splits.push(split);
          gsap.from(split.chars, {
            opacity: 0,
            yPercent: 55,
            rotateX: -85,
            transformOrigin: '50% 100%',
            transformPerspective: 700,
            duration: 0.85,
            ease: 'back.out(1.5)',
            stagger: 0.018,
            scrollTrigger: { trigger: title, start: 'top 84%', once: true },
          });
        });

        const settling = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-settle]'));
        if (settling.length) {
          gsap.set(settling, { opacity: 0, y: 26 });
          ScrollTrigger.batch(settling, {
            start: 'top 88%',
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.07, clearProps: 'transform' }),
          });
        }

        const cleanup = extra?.(root);
        return () => {
          cleanup?.();
          splits.forEach((split) => split.revert());
        };
      });
    };

    // Letters are measured when they are split, so wait for the typeface.
    if (document.fonts) document.fonts.ready.then(setup);
    else setup();

    return () => {
      alive = false;
      media.revert();
    };
    // Sections are static: set up once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
