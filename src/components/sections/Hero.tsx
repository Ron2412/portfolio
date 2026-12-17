import type { MouseEvent } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useLocation } from 'react-router-dom';
import { heroContent } from '../../data/hero';
import { Terminal } from '../Terminal/Terminal';
import { Magnetic } from '../ui/Magnetic';
import {
  MOTION_DISTANCE,
  MOTION_DURATIONS,
  MOTION_EASE,
  MOTION_STAGGER,
  useReducedMotion,
} from '../../lib/motion';
import { NetworkBackground } from './NetworkBackground';

export function Hero() {
  const shouldReduceMotion = useReducedMotion();
  const location = useLocation();

  // On the home page, CTAs scroll within the page instead of reloading it.
  const handleAnchorNav = (
    event: MouseEvent<HTMLAnchorElement>,
    sectionId: string,
  ) => {
    if (location.pathname !== '/') return;
    const target = document.getElementById(sectionId);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView();
  };

  const revealProps = (step: number) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: MOTION_DISTANCE.md },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: MOTION_DURATIONS.entrance,
            delay: step * MOTION_STAGGER.section,
            ease: MOTION_EASE.out,
          },
        };

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-center overflow-hidden"
    >
      <NetworkBackground />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <motion.h1
              {...revealProps(1)}
              id="hero-heading"
              className="text-text-primary mt-6 text-5xl font-semibold tracking-[-0.02em] sm:text-6xl lg:text-[4rem] lg:leading-[1.05]"
            >
              {heroContent.name}
              <span className="text-accent">.</span>
            </motion.h1>

            <motion.p
              {...revealProps(2)}
              className="text-text-secondary mt-6 max-w-[46ch] text-[17px] leading-[1.75] sm:text-lg"
            >
              {heroContent.intro}
            </motion.p>

            <motion.div
              {...revealProps(3)}
              className="mt-8 flex flex-wrap items-center gap-4 sm:gap-5"
            >
              <Magnetic className="inline-flex">
                <a
                  data-cursor="button"
                  href={heroContent.primaryCta.href}
                  onClick={(event) => handleAnchorNav(event, 'work')}
                  className="group bg-accent text-bg hover:bg-accent-hover active:bg-accent-active inline-flex min-h-[44px] items-center gap-2.5 px-4 py-3 text-sm font-medium transition-colors duration-150 active:translate-y-px sm:px-5"
                >
                  <span>{heroContent.primaryCta.label}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
              </Magnetic>

              <a
                href={heroContent.secondaryCta.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group border-border-strong text-text-primary hover:border-accent active:text-accent inline-flex min-h-[44px] items-center gap-1.5 self-start border-b pb-1 text-sm font-medium transition-colors duration-150"
              >
                <span>{heroContent.secondaryCta.label}</span>
                <ArrowUpRight
                  className="text-text-secondary group-hover:text-accent hidden h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:block"
                  aria-hidden="true"
                />
              </a>
            </motion.div>
          </div>

          <motion.div {...revealProps(1)} className="lg:col-span-7">
            <Terminal />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
