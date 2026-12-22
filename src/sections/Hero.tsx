import { useEffect, useRef } from 'react';
import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { Stage } from '../components/Stage';
import { mailto, profile } from '../data/portfolio';
import { gsap } from '../motion/scroll';
import { usePressableLetters } from '../motion/usePressableLetters';
import { pins, prefersReducedMotion } from '../pins/director';
import { vars } from '../utils/css';

const LINES = ['Mohammad', 'Shad Alam.'];

export function Hero({ ready }: { ready: boolean }) {
  const section = useRef<HTMLElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  usePressableLetters(name, ready);

  useEffect(() => {
    const root = section.current;
    if (!ready || !root) return;
    if (prefersReducedMotion()) {
      pins.intro.progress = 1;
      return;
    }
    // The disc tips over and gains depth while the name fills in from hairline to extra bold.
    const timeline = gsap
      .timeline()
      .to(pins.intro, { progress: 1, duration: 1.8, ease: 'expo.inOut' }, 0.05)
      .fromTo(
        root.querySelectorAll('.letter'),
        { '--weight': 100, opacity: 0, yPercent: 26 },
        { '--weight': 800, opacity: 1, yPercent: 0, duration: 1.05, ease: 'expo.out', stagger: 0.032 },
        0.75,
      )
      .fromTo(
        root.querySelectorAll('[data-enter]'),
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.075, clearProps: 'transform' },
        1.15,
      );
    return () => {
      timeline.kill();
    };
  }, [ready]);

  return (
    <section ref={section} id="home" className="hero" data-theme="haze" tabIndex={-1}>
      <h1 ref={name} className="hero-name display" aria-label={profile.name}>
        {LINES.map((line) => (
          <span key={line} className="hero-line" aria-hidden="true">
            {line.split(' ').map((word) => (
              <span key={word} className="hero-word">
                {word.split('').map((letter, i) => (
                  <span key={i} className="letter">
                    {letter}
                  </span>
                ))}
              </span>
            ))}
          </span>
        ))}
      </h1>

      <p className="hero-role" data-enter>
        <strong>{profile.role}</strong>
        <span>{profile.focus}</span>
      </p>

      <Stage name="hero" className="hero-stage" />

      <p className="hero-intro" data-enter>
        {profile.intro}
      </p>

      <div className="hero-actions" data-enter>
        <Button href="#projects">Explore Projects</Button>
        <Button href="#contact" variant="soft">
          Contact Me
        </Button>
        <a href={mailto} className="text-link">
          <Icon name="mail" />
          Email Me
        </a>
      </div>

      <div className="hero-foot" data-enter>
        <p className="availability">
          <i aria-hidden="true" />
          {profile.availability}
        </p>
        <a href="#about" className="scroll-cue">
          <b>Scroll</b>
          <span aria-hidden="true">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <i key={i} style={vars({ '--i': i })} />
            ))}
          </span>
        </a>
      </div>
    </section>
  );
}
