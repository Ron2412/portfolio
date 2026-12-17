import { useRef } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';

interface TiltProps {
  children: ReactNode;
  className?: string;
  /** Maximum rotation in degrees at the card edges. */
  maxTilt?: number;
  /** Slight scale-up while the pointer is inside. */
  hoverScale?: number;
}

/**
 * Wraps content in a subtle pointer-driven 3D tilt.
 * Falls back to a flat card for touch input and reduced-motion users.
 */
export function Tilt({
  children,
  className,
  maxTilt = 7,
  hoverScale = 1.008,
}: TiltProps) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springX = useSpring(rotateX, {
    stiffness: 150,
    damping: 20,
    mass: 0.35,
  });
  const springY = useSpring(rotateY, {
    stiffness: 150,
    damping: 20,
    mass: 0.35,
  });

  const updateRect = () => {
    if (ref.current) rectRef.current = ref.current.getBoundingClientRect();
  };

  const handlePointerEnter = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || event.pointerType !== 'mouse') return;
    updateRect();
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || event.pointerType !== 'mouse' || !ref.current)
      return;

    const rect = rectRef.current ?? ref.current.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    rectRef.current = rect;

    const offsetX = (event.clientX - rect.left) / rect.width - 0.5;
    const offsetY = (event.clientY - rect.top) / rect.height - 0.5;

    rotateY.set(offsetX * maxTilt * 2);
    rotateX.set(offsetY * -maxTilt * 2);
  };

  const resetTilt = () => {
    rectRef.current = null;
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
      whileHover={shouldReduceMotion ? undefined : { scale: hoverScale }}
      style={{
        rotateX: springX,
        rotateY: springY,
        transformPerspective: 1400,
        transformStyle: 'preserve-3d',
      }}
    >
      {children}
    </motion.div>
  );
}
