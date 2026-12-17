import { useReducedMotion as useMotionReducedMotion } from 'motion/react';

export const MOTION_DURATIONS = {
  micro: 0.15,
  ui: 0.25,
  entrance: 0.4,
  ambient: 0.7,
} as const;

export const MOTION_EASE = {
  out: [0.22, 1, 0.36, 1] as const,
  inOut: [0.4, 0, 0.2, 1] as const,
  linear: 'linear' as const,
} as const;

export const MOTION_STAGGER = {
  tight: 0.04,
  section: 0.07,
} as const;

export const MOTION_DISTANCE = {
  sm: 6,
  md: 12,
} as const;

export function useReducedMotion(): boolean {
  return Boolean(useMotionReducedMotion());
}
