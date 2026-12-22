import { useEffect, useRef, useState } from 'react';
import { navigation, profile } from '../data/portfolio';
import { gsap, lockScroll, ScrollTrigger } from '../motion/scroll';
import { prefersReducedMotion } from '../pins/director';
import { vars } from '../utils/css';

export function Navigation() {
  const [active, setActive] = useState('home');
  const [theme, setTheme] = useState('haze');
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  // Which section is being read, and which one is passing under the bar.
  useEffect(() => {
    const triggers = navigation.flatMap(({ id }) => {
      const section = document.getElementById(id);
      if (!section) return [];
      return [
        ScrollTrigger.create({
          trigger: section,
          start: 'top 45%',
          end: 'bottom 45%',
          onToggle: (self) => self.isActive && setActive(id),
        }),
        ScrollTrigger.create({
          trigger: section,
          start: 'top 36px',
          end: 'bottom 36px',
          onToggle: (self) => self.isActive && setTheme(section.dataset.theme ?? 'haze'),
        }),
      ];
    });
    return () => triggers.forEach((trigger) => trigger.kill());
  }, []);

  // The marker is a pin head that hops from link to link.
  useEffect(() => {
    const place = (animate: boolean) => {
      const link = list.current?.querySelector<HTMLElement>(`a[href="#${active}"]`);
      if (!link || !marker.current) return;
      const x = link.offsetLeft + link.offsetWidth / 2;
      gsap.killTweensOf(marker.current);
      if (!animate || prefersReducedMotion()) {
        gsap.set(marker.current, { x, y: 0 });
        return;
      }
      gsap.to(marker.current, { x, duration: 0.45, ease: 'power2.inOut' });
      gsap.to(marker.current, { keyframes: { y: [0, -14, 0] }, duration: 0.45, ease: 'none' });
    };
    place(true);
    const onResize = () => place(false);
    window.addEventListener('resize', onResize);
    document.fonts?.ready.then(onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [active]);

  // The menu behaves like a dialog: focus moves in, Escape closes, focus returns.
  useEffect(() => {
    if (!open) return;
    const button = toggle.current;
    lockScroll(true);
    menu.current?.querySelector('a')?.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        button?.focus();
      }
      if (event.key !== 'Tab') return;
      const stops = [button, ...(menu.current?.querySelectorAll<HTMLElement>('a') ?? [])];
      const at = stops.indexOf(document.activeElement as HTMLElement);
      const next = (at + (event.shiftKey ? -1 : 1) + stops.length) % stops.length;
      event.preventDefault();
      stops[next]?.focus();
    };
    const wide = window.matchMedia('(min-width: 1024px)');
    const onWide = () => wide.matches && setOpen(false);
    document.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      lockScroll(false);
      document.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [open]);

  return (
    <header className="nav" data-theme={open ? 'ink' : theme}>
      <a href="#home" className="nav-brand display" onClick={() => setOpen(false)} aria-label={`MSA, ${profile.name}, back to top`}>
        MSA
      </a>

      <nav aria-label="Main" className="nav-links">
        <ul ref={list}>
          {navigation.map(({ id, label }) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={active === id ? 'true' : undefined}>
                {label}
              </a>
            </li>
          ))}
        </ul>
        <span ref={marker} className="nav-marker" aria-hidden="true" />
      </nav>

      <button
        ref={toggle}
        type="button"
        className="nav-toggle"
        aria-expanded={open}
        aria-controls="menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((value) => !value)}
      >
        <i />
        <i />
      </button>

      <div ref={menu} id="menu" className="menu" data-open={open} inert={!open}>
        <nav aria-label="Mobile">
          <ul>
            {navigation.map(({ id, label }, index) => (
              <li key={id} style={vars({ '--i': index })}>
                <a
                  href={`#${id}`}
                  className="display"
                  aria-current={active === id ? 'true' : undefined}
                  onClick={() => {
                    setOpen(false);
                    lockScroll(false);
                  }}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
