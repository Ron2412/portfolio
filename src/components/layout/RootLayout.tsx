import { AnimatePresence, motion } from 'motion/react';
import { Outlet, useLocation } from 'react-router-dom';
import {
  MOTION_DISTANCE,
  MOTION_DURATIONS,
  MOTION_EASE,
  useReducedMotion,
} from '../../lib/motion';
import { Footer } from '../sections/Footer';
import { Navbar } from '../sections/Navbar';
import { SiteBackground } from './SiteBackground';
import { CustomCursor } from '../ui/CustomCursor';
import { ScrollProgress } from '../ui/ScrollProgress';
import { SkipLink } from '../ui/SkipLink';

export function RootLayout() {
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="site-shell text-text-primary flex min-h-screen flex-col">
      <SiteBackground />
      <SkipLink />
      <CustomCursor />
      <ScrollProgress />
      <Navbar />

      <main id="main-content" className="relative z-10 flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={
              shouldReduceMotion ? false : { opacity: 0, y: MOTION_DISTANCE.sm }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              shouldReduceMotion
                ? undefined
                : {
                    opacity: 0,
                    y: -MOTION_DISTANCE.sm,
                    transition: {
                      duration: MOTION_DURATIONS.micro,
                      ease: MOTION_EASE.inOut,
                    },
                  }
            }
            transition={{
              duration: shouldReduceMotion ? 0 : MOTION_DURATIONS.ui,
              ease: MOTION_EASE.out,
            }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}
