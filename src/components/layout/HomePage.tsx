import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { About } from '../sections/About';
import { Contact } from '../sections/Contact';
import { Experience } from '../sections/Experience';
import { Hero } from '../sections/Hero';
import { Skills } from '../sections/Skills';
import { Work } from '../sections/Work';

export function HomePage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }

    const target = document.getElementById(hash.slice(1));
    if (target) {
      target.scrollIntoView();
    }
  }, [hash]);

  return (
    <>
      <Hero />

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Work />
        <About />
        <Skills />
        <Experience />
        <Contact />
      </div>
    </>
  );
}
