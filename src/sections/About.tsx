import { useRef } from 'react';
import { Stage } from '../components/Stage';
import { about } from '../data/portfolio';
import { gsap, ScrollTrigger } from '../motion/scroll';
import { useSectionMotion } from '../motion/useSectionMotion';
import { pins } from '../pins/director';
import { vars } from '../utils/css';

export function About() {
  const section = useRef<HTMLElement>(null);

  useSectionMotion(section, (root) => {
    // Curious first, builder second: the relief turns from a question into code.
    ScrollTrigger.create({
      trigger: root.querySelector('.about-stage'),
      start: 'center 42%',
      onToggle: (self) => pins.setRelief('about', self.isActive ? 'code' : 'question'),
      end: '+=99999',
    });

    const facts = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('.fact'));
    const media = gsap.matchMedia();
    media.add('(min-width: 1024px)', () => {
      gsap.from(facts, {
        yPercent: 104,
        ease: 'none',
        stagger: 0.12,
        scrollTrigger: { trigger: '.facts', start: 'top 92%', end: 'bottom 88%', scrub: 0.6 },
      });
    });
    media.add('(max-width: 1023px)', () => {
      facts.forEach((fact) => {
        gsap.from(fact, {
          xPercent: -70,
          duration: 0.9,
          ease: 'back.out(1.2)',
          scrollTrigger: { trigger: fact, start: 'top 94%', once: true },
        });
      });
    });
    return () => media.revert();
  });

  return (
    <section ref={section} id="about" className="about" data-theme="pale" tabIndex={-1}>
      <div className="about-copy">
        <h2 className="heading display" data-rise>
          <span onPointerEnter={() => pins.setRelief('about', 'question')}>Curious by Nature.</span>{' '}
          <span onPointerEnter={() => pins.setRelief('about', 'code')}>Builder by Choice.</span>
        </h2>
        <div className="about-text">
          {about.paragraphs.map((paragraph, i) => (
            <p key={i} data-settle>
              {paragraph}
            </p>
          ))}
        </div>
      </div>

      <Stage name="about" className="about-stage" />

      <dl className="facts">
        {about.facts.map(({ term, value }, i) => (
          <div key={term} className="fact" style={vars({ '--i': i })}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
