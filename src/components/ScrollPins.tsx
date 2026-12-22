import { useEffect, useRef, useState } from 'react';
import { navigation } from '../data/portfolio';
import { ScrollTrigger } from '../motion/scroll';

const COUNT = 42;

/** Scroll progress as a row of pins seen from the side: the raised ones mark where you are. */
export function ScrollPins() {
  const ref = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState('haze');

  useEffect(() => {
    const rail = ref.current;
    if (!rail) return;
    const bars = Array.from(rail.children) as HTMLElement[];
    const paint = (progress: number) => {
      bars.forEach((bar, i) => {
        const distance = i / (COUNT - 1) - progress;
        bar.style.transform = `scaleX(${(0.26 + 0.74 * Math.exp(-distance * distance * 260)).toFixed(3)})`;
      });
    };
    paint(0);

    const triggers = [
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (self) => paint(self.progress), onRefresh: (self) => paint(self.progress) }),
      ...navigation.flatMap(({ id }) => {
        const section = document.getElementById(id);
        if (!section) return [];
        return ScrollTrigger.create({
          trigger: section,
          start: 'top center',
          end: 'bottom center',
          onToggle: (self) => self.isActive && setTheme(section.dataset.theme ?? 'haze'),
        });
      }),
    ];
    return () => triggers.forEach((trigger) => trigger.kill());
  }, []);

  return (
    <div ref={ref} className="scroll-pins" data-theme={theme} aria-hidden="true">
      {Array.from({ length: COUNT }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  );
}
