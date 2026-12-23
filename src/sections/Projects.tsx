import { useRef, type ComponentType } from 'react';
import { Button } from '../components/Button';
import { Glyph } from '../components/Icon';
import { projects, type Project } from '../data/portfolio';
import { gsap } from '../motion/scroll';
import { useCardMotion } from '../motion/useCardMotion';
import { useSectionMotion } from '../motion/useSectionMotion';
import { vars } from '../utils/css';
import { DarkMetrixPreview } from './previews/DarkMetrixPreview';
import { DataGuardPreview } from './previews/DataGuardPreview';
import { FitFlowPreview } from './previews/FitFlowPreview';
import { RudoWorldPreview } from './previews/RudoWorldPreview';
import { SkolowingsPreview } from './previews/SkolowingsPreview';
import { TripzoPreview } from './previews/TripzoPreview';

const PREVIEWS: Record<Project['id'], ComponentType> = {
  dataguard: DataGuardPreview,
  tripzo: TripzoPreview,
  fitflow: FitFlowPreview,
  darkmetrix: DarkMetrixPreview,
  rudoworld: RudoWorldPreview,
  skolowings: SkolowingsPreview,
};

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const card = useRef<HTMLElement>(null);
  useCardMotion(card);
  const Preview = PREVIEWS[project.id];
  const { name, summary, details, stack, status, link } = project;

  return (
    <li className="project" style={vars({ '--i': index })}>
      <div className="card-shell">
        <article ref={card} className="card" data-project={project.id} data-active="false">
          <div className="card-copy">
            <p className="card-number">Project {String(index + 1).padStart(2, '0')}</p>
            <h3 className="card-title display">{name}</h3>
            <p className="card-summary">{summary}</p>
            {details && <p className="card-details">{details}</p>}
            {stack && (
              <ul className="card-stack" aria-label="Technology">
                {stack.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {status && <p className="card-status">{status}</p>}
            {link && (
              <Button
                href={link.href}
                external
                className="card-link"
                icon={link.href.includes('github.com') ? <Glyph name="github" className="button-icon" /> : undefined}
              >
                {link.label}
              </Button>
            )}
          </div>
          <div className="card-preview">
            <Preview />
          </div>
          <span className="card-light" aria-hidden="true" />
        </article>
      </div>
    </li>
  );
}

export function Projects() {
  const section = useRef<HTMLElement>(null);

  useSectionMotion(section, (root) => {
    // The deck: each card tips back as the next one slides over it.
    const media = gsap.matchMedia();
    media.add('(min-width: 1024px) and (min-height: 620px)', () => {
      const items = Array.from(root.querySelectorAll<HTMLElement>('.project'));
      items.slice(0, -1).forEach((item, i) => {
        gsap.to(item.querySelector('.card-shell'), {
          scale: 0.93,
          rotateX: -5,
          transformPerspective: 1400,
          transformOrigin: '50% 0%',
          ease: 'none',
          scrollTrigger: { trigger: items[i + 1], start: 'top 74%', end: 'top 12%', scrub: true },
        });
      });
    });
    return () => media.revert();
  });

  return (
    <section ref={section} id="projects" className="projects" data-theme="haze" tabIndex={-1}>
      <div className="projects-head">
        <h2 className="heading display" data-rise>
          Projects
        </h2>
        <p className="lead" data-settle>
          Four of these are live on the web, so open them up and look around.
        </p>
      </div>
      <ol className="project-list">
        {projects.map((project, index) => (
          <ProjectCard key={project.id} project={project} index={index} />
        ))}
      </ol>
    </section>
  );
}