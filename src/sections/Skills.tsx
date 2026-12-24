import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { Glyph } from '../components/Icon';
import { Stage } from '../components/Stage';
import type { GlyphName } from '../data/glyphs';
import { skillGroups } from '../data/portfolio';
import { useSectionMotion } from '../motion/useSectionMotion';
import { pins, prefersReducedMotion } from '../pins/director';

const ALL = skillGroups.flatMap((group) => group.skills);

export function Skills() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState<GlyphName>(ALL[0].glyph);
  const touchedAt = useRef(0);
  useSectionMotion(section);
     
     const [docked, setDocked] = useState(false);
  const undock = useRef(0);

  // Phones and tablets: the board is above the keys, so bring it into view after a tap.
  const dock = () => {
    const board = section.current?.querySelector('.skills-board');
    if (!board || window.innerWidth >= 1024) return;
    const box = board.getBoundingClientRect();
    // Stay put while most of the board can still be seen.
    if (!docked && box.top + box.height / 2 > 80) return;
    window.clearTimeout(undock.current);
    setDocked(true);
    undock.current = window.setTimeout(() => setDocked(false), 3500);
  };

  useEffect(() => {
    const root = section.current;
    if (!root) return;
    // Leaving the section puts the board back at once.
    const observer = new IntersectionObserver(([entry]) => !entry.isIntersecting && setDocked(false));
    observer.observe(root);
    return () => {
      observer.disconnect();
      window.clearTimeout(undock.current);
    };
  }, []);

  const press = useCallback((glyph: GlyphName) => {
    touchedAt.current = Date.now();
    setActive(glyph);
  }, []);

  useEffect(() => {
    pins.setRelief('skills', active as Parameters<typeof pins.setRelief>[1]);
  }, [active]);

  // Left alone, the board plays through the keys. Any interaction pauses it.
  useEffect(() => {
    const root = section.current;
    if (!root || prefersReducedMotion()) return;
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearInterval(timer);
        if (!entry.isIntersecting) return;
        timer = window.setInterval(() => {
          if (Date.now() - touchedAt.current < 7000 || document.hidden) return;
          setActive((current) => ALL[(ALL.findIndex((skill) => skill.glyph === current) + 1) % ALL.length].glyph);
        }, 2600);
      },
      { rootMargin: '-25% 0px' },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  const tilt = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;
    const key = event.currentTarget;
    const box = key.getBoundingClientRect();
    key.style.setProperty('--ry', `${(((event.clientX - box.left) / box.width) * 2 - 1) * 9}deg`);
    key.style.setProperty('--rx', `${(((event.clientY - box.top) / box.height) * 2 - 1) * -9}deg`);
  };
  const level = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.removeProperty('--rx');
    event.currentTarget.style.removeProperty('--ry');
  };

  return (
    <section ref={section} id="skills" className="skills" data-theme="ink" tabIndex={-1}>
      <div className="skills-board" data-docked={docked}>
        <Stage name="skills" className="skills-stage" />
      </div>

      <div className="skills-copy">
        <h2 className="heading display" data-rise>
          Skills &amp; Technologies
        </h2>
        <p className="lead" data-settle>
          Technologies and tools I have worked with or am learning. Press a key and the pins take its shape.
        </p>

        {skillGroups.map((group) => (
          <div key={group.name} className="cluster" data-tone={group.tone} data-settle>
            <h3>{group.name}</h3>
            {group.note && <p className="cluster-note">{group.note}</p>}
            <ul>
              {group.skills.map(({ name, glyph }) => (
                <li key={name}>
                  <button
                    type="button"
                    className="key"
                    aria-pressed={active === glyph}
                    onClick={() => {
                       press(glyph);
                         dock();
                        }}
                    onFocus={() => press(glyph)}
                    onPointerEnter={(event) => event.pointerType === 'mouse' && press(glyph)}
                    onPointerMove={tilt}
                    onPointerLeave={level}
                  >
                    <Glyph name={glyph} />
                    <span>{name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
