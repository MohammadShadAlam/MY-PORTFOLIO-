import { useRef } from 'react';
import { Stage } from '../components/Stage';
import { education } from '../data/portfolio';
import { gsap, ScrollTrigger } from '../motion/scroll';
import { useSectionMotion } from '../motion/useSectionMotion';
import { terraces } from '../pins/reliefs';

export function Education() {
  const section = useRef<HTMLElement>(null);

  useSectionMotion(section, (root) => {
    const list = root.querySelector<HTMLElement>('.steps');
    const steps = Array.from(root.querySelectorAll<HTMLElement>('.step'));

    // The scroll builds the sculpture: one terrace per entry.
    const raise = (progress: number) => {
      terraces.level = 0.4 + progress * steps.length;
    };
    const walk = ({ progress }: { progress: number }) => {
      list?.style.setProperty('--grown', progress.toFixed(3));
      steps.forEach((step, i) => {
        step.dataset.reached = String(progress * steps.length > i - 0.02);
      });
    };
    ScrollTrigger.create({ trigger: list, start: 'top 66%', end: 'bottom 74%', onUpdate: walk, onRefresh: walk });

    // Side by side, the terraces follow the entries. Stacked, they rise while the sculpture is in view.
    const media = gsap.matchMedia();
    const follow = (trigger: Element | null, start: string, end: string) => () => {
      const update = (self: ScrollTrigger) => raise(self.progress);
      ScrollTrigger.create({ trigger, start, end, onUpdate: update, onRefresh: update });
    };
    media.add('(min-width: 1024px)', follow(list, 'top 66%', 'bottom 74%'));
    media.add('(max-width: 1023px)', follow(root.querySelector('.education-stage'), 'top 88%', 'bottom 62%'));

    return () => {
      media.revert();
      terraces.level = 4;
      list?.style.removeProperty('--grown');
      steps.forEach((step) => delete step.dataset.reached);
    };
  });

  return (
    <section ref={section} id="education" className="education" data-theme="madder" tabIndex={-1}>
      <div className="education-copy">
        <h2 className="heading display" data-rise>
          Education &amp; Journey
        </h2>
        <ol className="steps">
          {education.map(({ term, value, note }) => (
            <li key={term} className="step">
              <div className="step-card">
                <p>{term}</p>
                <h3>{value}</h3>
                {note && <p className="step-note">{note}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="education-board">
        <Stage name="education" className="education-stage" />
      </div>
    </section>
  );
}
