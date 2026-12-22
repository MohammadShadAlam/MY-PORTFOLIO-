import { useEffect, useRef } from 'react';
import { gsap } from '../../motion/scroll';
import { prefersReducedMotion } from '../../pins/director';
import { vars } from '../../utils/css';

const STRIPS = 36;
const PAGES = ['shot-rudoworld-home', 'shot-rudoworld-about', 'shot-rudoworld-why'];
const PER_PAGE = STRIPS / PAGES.length;

/** Three pages of the site wrapped around a turning column. The cursor steers it. */
export function RudoWorldPreview() {
  const drum = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = drum.current;
    const card = node?.closest<HTMLElement>('.card');
    if (!node || !card || prefersReducedMotion()) return;
    let angle = -52;
    const turn = (_time: number, deltaMs: number) => {
      const steer = parseFloat(card.style.getPropertyValue('--px')) || 0;
      angle -= (8 + steer * 58) * Math.min(deltaMs / 1000, 0.05);
      node.style.setProperty('--spin', `${angle.toFixed(2)}deg`);
    };
    const observer = new IntersectionObserver(([entry]) => {
      gsap.ticker.remove(turn);
      if (entry.isIntersecting) gsap.ticker.add(turn);
    });
    observer.observe(card);
    return () => {
      observer.disconnect();
      gsap.ticker.remove(turn);
    };
  }, []);

  return (
    <div
      className="scene rw"
      role="img"
      aria-label="Three pages of the RudoWorld website wrapped around a turning advertising column."
    >
      <div className="rw-column">
        <div ref={drum} className="rw-drum">
          <i className="rw-lid" />
          {Array.from({ length: STRIPS }, (_, k) => (
            <i
              key={k}
              className={`rw-strip ${PAGES[Math.floor(k / PER_PAGE)]}`}
              style={vars({ '--k': k, '--slice': k % PER_PAGE })}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
