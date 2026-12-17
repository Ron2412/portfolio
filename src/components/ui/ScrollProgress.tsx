import { motion, useScroll, useSpring } from 'motion/react';
import { useReducedMotion } from '../../lib/motion';

/**
 * Hairline reading-progress indicator pinned to the top of the viewport.
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const shouldReduceMotion = useReducedMotion();
  const spring = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    mass: 0.25,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="bg-accent/70 fixed inset-x-0 top-0 z-[60] h-[2px] origin-left"
      style={{ scaleX: shouldReduceMotion ? scrollYProgress : spring }}
    />
  );
}
