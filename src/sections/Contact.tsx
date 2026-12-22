import { useEffect, useRef, useState } from 'react';
import { Button } from '../components/Button';
import { Glyph, Icon } from '../components/Icon';
import { Stage } from '../components/Stage';
import type { GlyphName } from '../data/glyphs';
import { contact, mailto, mailtoInquiry, profile, socials } from '../data/portfolio';
import { useSectionMotion } from '../motion/useSectionMotion';
import { pins } from '../pins/director';
import { copyText } from '../utils/copyText';

export function Contact() {
  const section = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef(0);
  useSectionMotion(section);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    const copied = await copyText(profile.email);
    setStatus(copied ? 'copied' : 'failed');
    if (copied) pins.setRelief('contact', 'check');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setStatus('idle');
      pins.setRelief('contact');
    }, 2400);
  };

  const preview = (glyph?: GlyphName) => () =>
    pins.setRelief('contact', glyph as Parameters<typeof pins.setRelief>[1]);

  return (
    <section ref={section} id="contact" className="contact" data-theme="marigold" tabIndex={-1}>
      <h2 className="contact-title display" data-rise>
        Let’s make it happen.
      </h2>

      <Stage name="contact" className="contact-stage" />

      <div className="contact-body">
        <p className="lead" data-settle>
          {contact.text}
        </p>

        <p className="contact-email" data-settle>
          <a href={mailto}>{profile.email}</a>
        </p>

        <div className="contact-actions" data-settle>
          <Button href={mailtoInquiry} icon={<Icon name="mail" className="button-icon" />}>
            Send Me an Email
          </Button>
          <Button
            variant="soft"
            onClick={copy}
            icon={<Icon name={status === 'copied' ? 'check' : 'copy'} className="button-icon" />}
          >
            {status === 'copied' ? 'Copied!' : 'Copy email'}
          </Button>
          <span className="sr-only" role="status">
            {status === 'copied' && 'Email address copied'}
            {status === 'failed' && 'Copying is blocked here. Select the address above instead.'}
          </span>
        </div>
        {status === 'failed' && (
          <p className="contact-note" aria-hidden="true">
            Copying is blocked here. Select the address above instead.
          </p>
        )}
      </div>

      <ul className="socials" data-settle>
        {socials.map(({ name, handle, href, glyph }) => (
          <li key={name}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onPointerEnter={preview(glyph)}
              onPointerLeave={preview()}
              onFocus={preview(glyph)}
              onBlur={preview()}
            >
              <Glyph name={glyph} />
              <span>
                <strong>{name}</strong>
                <span>{handle}</span>
              </span>
              <Icon name="external" className="button-icon" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>

      <footer className="footer">
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
        <a href="#home" className="text-link">
          <Icon name="up" />
          Back to top
        </a>
      </footer>
    </section>
  );
}
