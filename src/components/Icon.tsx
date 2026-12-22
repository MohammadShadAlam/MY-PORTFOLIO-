import { GLYPHS, type GlyphName } from '../data/glyphs';

/** Brand mark, drawn from the same path the pins use. */
export function Glyph({ name, className }: { name: GlyphName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d={GLYPHS[name]} />
    </svg>
  );
}

const ICONS = {
  external: 'M8 6h10v10M18 6 6.5 17.5',
  mail: 'M3.5 6h17v12h-17zM4 6.6l8 6.4 8-6.4',
  copy: 'M9 9h10.5v11H9zM15 9V4H4.5v11H9',
  check: 'M4.5 12.8 9.8 18 19.5 7',
  up: 'M12 19V5.5M5.8 11.4 12 5.2l6.2 6.2',
};

export function Icon({ name, className }: { name: keyof typeof ICONS; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}
