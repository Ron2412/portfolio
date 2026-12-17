import { useEffect, useState } from 'react';

/**
 * Tracks which page section currently sits in the upper third of the viewport.
 * Used to keep navigation state in sync with scroll position. Sections are
 * looked up on each update so late-mounted route content is picked up.
 */
export function useActiveSection(sectionIds: readonly string[]) {
  const [activeSection, setActiveSection] = useState<string | null>(null);

  useEffect(() => {
    if (sectionIds.length === 0) {
      setActiveSection(null);
      return;
    }

    let frame = 0;

    const update = () => {
      frame = 0;

      const sections = sectionIds
        .map((id) => document.getElementById(id))
        .filter((section): section is HTMLElement => section !== null);

      if (sections.length === 0) {
        setActiveSection(null);
        return;
      }

      const threshold = window.innerHeight * 0.38;
      let current: string | null = null;

      for (const section of sections) {
        if (section.getBoundingClientRect().top <= threshold) {
          current = section.id;
        }
      }

      // The final section may never reach the threshold on short pages,
      // so treat the end of the document as reaching it.
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (atBottom) {
        current = sections[sections.length - 1]?.id ?? current;
      }

      setActiveSection(current);
    };

    const requestUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);

    // Sections can mount after a page transition completes.
    const observer =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(requestUpdate)
        : null;
    if (observer) {
      observer.observe(document.body, { childList: true, subtree: true });
    }

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      observer?.disconnect();
    };
  }, [sectionIds]);

  return activeSection;
}
