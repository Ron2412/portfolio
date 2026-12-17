import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import {
  MOTION_DISTANCE,
  MOTION_DURATIONS,
  MOTION_EASE,
  useReducedMotion,
} from '../../lib/motion';

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Seconds to wait before the reveal starts. */
  delay?: number;
  /** Vertical travel distance in pixels. */
  distance?: number;
}

/**
 * Fades and lifts content into view as it enters the viewport.
 * Runs once per element; falls back to static content for reduced motion.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  distance = MOTION_DISTANCE.md,
}: RevealProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: MOTION_DURATIONS.entrance,
        delay,
        ease: MOTION_EASE.out,
      }}
    >
      {children}
    </motion.div>
  );
}
