import { useCallback, useEffect, useState } from 'react';
import { Navigation } from './components/Navigation';
import { PinCanvas } from './components/PinCanvas';
import { Preloader } from './components/Preloader';
import { ScrollPins } from './components/ScrollPins';
import { lockScroll, ScrollTrigger, scrollToSection, startSmoothScroll } from './motion/scroll';
import { About } from './sections/About';
import { Contact } from './sections/Contact';
import { Education } from './sections/Education';
import { Hero } from './sections/Hero';
import { Projects } from './sections/Projects';
import { Skills } from './sections/Skills';

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => startSmoothScroll(), []);

  useEffect(() => {
    lockScroll(!ready);
    if (!ready) return;
    document.documentElement.dataset.ready = 'true';
    ScrollTrigger.refresh();
    const target = window.location.hash.slice(1);
    if (target && target !== 'home') scrollToSection(target, true);
  }, [ready]);

  const open = useCallback(() => setReady(true), []);

  return (
    <>
      <a href="#about" className="skip-link">
        Skip to content
      </a>
      <Preloader onDone={open} />
      <PinCanvas />
      <Navigation />
      <ScrollPins />
      <main>
        <Hero ready={ready} />
        <About />
        <Skills />
        <Projects />
        <Education />
        <Contact />
      </main>
    </>
  );
}
