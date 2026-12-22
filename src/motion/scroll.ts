import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { prefersReducedMotion } from '../pins/director';

gsap.registerPlugin(ScrollTrigger, SplitText);
ScrollTrigger.config({ ignoreMobileResize: true });

let lenis: Lenis | null = null;

/**
 * Lenis only softens the mouse wheel. The page still scrolls natively, so touch, keyboard,
 * scrollbars and find-in-page behave as usual. It stays off for reduced motion.
 */
export function startSmoothScroll() {
  let raf: ((time: number) => void) | null = null;

  if (!prefersReducedMotion()) {
    lenis = new Lenis({ lerp: 0.14, wheelMultiplier: 1.05 });
    lenis.on('scroll', ScrollTrigger.update);
    raf = (time) => lenis?.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
  }

  document.addEventListener('click', followAnchor);

  return () => {
    document.removeEventListener('click', followAnchor);
    if (raf) gsap.ticker.remove(raf);
    lenis?.destroy();
    lenis = null;
  };
}

export function lockScroll(locked: boolean) {
  document.documentElement.classList.toggle('is-locked', locked);
  if (locked) lenis?.stop();
  else lenis?.start();
}

export function scrollToSection(id: string, instant = false) {
  const section = document.getElementById(id);
  if (!section) return;
  if (lenis && !instant) {
    lenis.scrollTo(section, { duration: 1.25, easing: (t) => 1 - Math.pow(1 - t, 4), force: true });
  } else {
    section.scrollIntoView({ behavior: 'auto' });
  }
  // Keep keyboard and screen reader users in step with the viewport.
  section.focus({ preventScroll: true });
}

/** One listener covers every in-page link: navigation, hero buttons, back to top. */
function followAnchor(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
  const link = (event.target as Element | null)?.closest?.('a[href^="#"]');
  const id = link?.getAttribute('href')?.slice(1);
  if (!id || !document.getElementById(id)) return;
  event.preventDefault();
  scrollToSection(id);
  try {
    history.replaceState(null, '', `#${id}`);
  } catch {
    // Some embedded previews block history changes. Scrolling still works.
  }
}

export { gsap, ScrollTrigger, SplitText };
