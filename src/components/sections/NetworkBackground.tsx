import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  MOTION_DURATIONS,
  MOTION_EASE,
  useReducedMotion,
} from '../../lib/motion';

const VIEW_W = 1200;
const VIEW_H = 800;
const GAP = 80;
const COLS = VIEW_W / GAP + 1; // 16
const ROWS = VIEW_H / GAP + 1; // 11
const SPOTLIGHT_RADIUS = 280;
const GLOW_SIZE = 640;

interface MeshNode {
  id: string;
  x: number;
  y: number;
  major: boolean;
}

const NODES: MeshNode[] = [];
for (let row = 0; row < ROWS; row += 1) {
  for (let col = 0; col < COLS; col += 1) {
    NODES.push({
      id: `${row}-${col}`,
      x: col * GAP,
      y: row * GAP,
      major: col % 4 === 0 && row % 4 === 0,
    });
  }
}

/**
 * A few hand-picked links carry an animated packet, so the mesh reads as
 * live infrastructure without turning the whole background into noise.
 */
const PULSE_LINKS = new Set([
  '3-2|3-3',
  '2-12|2-13',
  '5-9|6-9',
  '4-8|5-8',
  '1-5|1-6',
  '6-4|7-4',
  '7-11|7-12',
  '2-6|3-6',
]);

const MESH = (() => {
  const base: string[] = [];
  const diagonals: string[] = [];
  const pulses: {
    key: string;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  }[] = [];

  const addEdge = (
    key: string,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
  ) => {
    base.push(`M${x1} ${y1}L${x2} ${y2}`);
    if (PULSE_LINKS.has(key)) pulses.push({ key, x1, y1, x2, y2 });
  };

  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const x = col * GAP;
      const y = row * GAP;

      if (col < COLS - 1) {
        addEdge(`${row}-${col}|${row}-${col + 1}`, x, y, x + GAP, y);
      }

      if (row < ROWS - 1) {
        addEdge(`${row}-${col}|${row + 1}-${col}`, x, y, x, y + GAP);
      }

      // Sparse diagonals break the rigid grid into something more like a mesh.
      if ((row + col) % 5 === 0 && col < COLS - 1 && row < ROWS - 1) {
        diagonals.push(`M${x} ${y}L${x + GAP} ${y + GAP}`);
      }
    }
  }

  return { base: base.join(' '), diagonals: diagonals.join(' '), pulses };
})();

export function NetworkBackground() {
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const accentOverlayRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const accentSvgRef = useRef<SVGSVGElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const [isPaused, setIsPaused] = useState(false);

  // Stop the ambient packet animation while the hero is off-screen.
  useEffect(() => {
    if (shouldReduceMotion) return;

    const el = containerRef.current;
    let inView = true;

    const updatePauseState = () => {
      const hidden =
        typeof document !== 'undefined' &&
        document.visibilityState === 'hidden';
      setIsPaused(hidden || !inView);
    };

    const observer =
      typeof IntersectionObserver !== 'undefined' && el
        ? new IntersectionObserver(
            ([entry]) => {
              inView = Boolean(entry?.isIntersecting);
              updatePauseState();
            },
            { threshold: 0.01 },
          )
        : null;

    if (observer && el) observer.observe(el);
    document.addEventListener('visibilitychange', updatePauseState);

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', updatePauseState);
    };
  }, [shouldReduceMotion]);

  // Bounded scroll parallax; the mesh drifts a little slower than the page.
  // Written straight to the wrapper so scrolling never re-renders the mesh.
  useEffect(() => {
    if (shouldReduceMotion) return;

    const node = scrollRef.current;
    if (!node) return;

    const handleScroll = () => {
      const offset = Math.min(window.scrollY * 0.035, 20);
      node.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => window.removeEventListener('scroll', handleScroll);
  }, [shouldReduceMotion]);

  /**
   * Cursor spotlight, orange radial glow and slight pointer parallax.
   *
   * The illuminated mesh copy lives inside a small, statically masked viewport
   * that follows the pointer with transform only. A full-size copy of the mesh
   * is counter-translated inside it, so the visible lines stay aligned with the
   * resting mesh while the browser only moves composited layers. The whole
   * mesh layer also drifts a few pixels against the pointer for depth. All of
   * this happens inside one rAF loop driven by pointer events — no React state
   * updates on movement.
   */
  useEffect(() => {
    if (shouldReduceMotion) return;

    const container = containerRef.current;
    const parallax = parallaxRef.current;
    const overlay = accentOverlayRef.current;
    const spot = spotlightRef.current;
    const accentSvg = accentSvgRef.current;
    const glow = glowRef.current;
    if (!container || !parallax || !overlay || !spot || !accentSvg || !glow)
      return;

    let rect = container.getBoundingClientRect();
    let geometryDirty = true;
    let frame = 0;
    let running = false;
    let pointerX = 0;
    let pointerY = 0;
    let pointerInside = false;

    const target = {
      x: rect.width / 2 || SPOTLIGHT_RADIUS,
      y: rect.height / 2 || SPOTLIGHT_RADIUS,
      opacity: 0,
    };
    const current = { ...target };
    let parallaxX = 0;
    let parallaxY = 0;
    let targetParallaxX = 0;
    let targetParallaxY = 0;

    const refreshGeometry = () => {
      rect = container.getBoundingClientRect();
      container.style.setProperty('--network-w', `${Math.round(rect.width)}px`);
      container.style.setProperty(
        '--network-h',
        `${Math.round(rect.height)}px`,
      );
    };

    const paint = () => {
      const maskX = current.x - SPOTLIGHT_RADIUS;
      const maskY = current.y - SPOTLIGHT_RADIUS;
      parallax.style.transform = `translate3d(${parallaxX.toFixed(2)}px, ${parallaxY.toFixed(2)}px, 0)`;
      spot.style.transform = `translate3d(${maskX.toFixed(1)}px, ${maskY.toFixed(1)}px, 0)`;
      accentSvg.style.transform = `translate3d(${(-maskX).toFixed(1)}px, ${(-maskY).toFixed(1)}px, 0)`;
      overlay.style.opacity = current.opacity.toFixed(3);
      const glowX = current.x + parallaxX - GLOW_SIZE / 2;
      const glowY = current.y + parallaxY - GLOW_SIZE / 2;
      glow.style.transform = `translate3d(${glowX.toFixed(1)}px, ${glowY.toFixed(1)}px, 0)`;
      glow.style.opacity = (current.opacity * 0.9).toFixed(3);
    };

    const tick = () => {
      frame = 0;

      if (geometryDirty) {
        refreshGeometry();
        geometryDirty = false;
      }

      if (pointerInside) {
        const localX = pointerX - rect.left;
        const localY = pointerY - rect.top;
        const inside =
          rect.width > 0 &&
          rect.height > 0 &&
          localX >= 0 &&
          localX <= rect.width &&
          localY >= 0 &&
          localY <= rect.height;

        if (inside) {
          // Spotlight coordinates are relative to the pointer-parallax layer.
          target.x = localX - parallaxX;
          target.y = localY - parallaxY;
          target.opacity = 1;
          targetParallaxX = Math.max(
            -6,
            Math.min(6, (localX / rect.width - 0.5) * -12),
          );
          targetParallaxY = Math.max(
            -5,
            Math.min(5, (localY / rect.height - 0.5) * -10),
          );
        } else {
          target.opacity = 0;
          targetParallaxX = 0;
          targetParallaxY = 0;
        }
      } else {
        targetParallaxX = 0;
        targetParallaxY = 0;
      }

      current.x += (target.x - current.x) * 0.16;
      current.y += (target.y - current.y) * 0.16;
      current.opacity += (target.opacity - current.opacity) * 0.12;
      parallaxX += (targetParallaxX - parallaxX) * 0.08;
      parallaxY += (targetParallaxY - parallaxY) * 0.08;

      const settled =
        Math.abs(target.x - current.x) < 0.4 &&
        Math.abs(target.y - current.y) < 0.4 &&
        Math.abs(target.opacity - current.opacity) < 0.004 &&
        Math.abs(targetParallaxX - parallaxX) < 0.05 &&
        Math.abs(targetParallaxY - parallaxY) < 0.05;

      if (settled) {
        current.x = target.x;
        current.y = target.y;
        current.opacity = target.opacity;
        parallaxX = targetParallaxX;
        parallaxY = targetParallaxY;
        paint();
        running = false;
        return;
      }

      paint();
      frame = window.requestAnimationFrame(tick);
    };

    const kick = () => {
      if (running) return;
      running = true;
      frame = window.requestAnimationFrame(tick);
    };

    const markGeometryDirty = () => {
      geometryDirty = true;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      pointerInside = true;
      kick();
    };

    const handlePointerLeave = () => {
      pointerInside = false;
      kick();
    };

    window.addEventListener('pointermove', handlePointerMove, {
      passive: true,
    });
    window.addEventListener('scroll', markGeometryDirty, { passive: true });
    window.addEventListener('resize', markGeometryDirty);
    document.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', markGeometryDirty);
      window.removeEventListener('resize', markGeometryDirty);
      document.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
    };
  }, [shouldReduceMotion]);

  return (
    <motion.div
      ref={containerRef}
      aria-hidden="true"
      initial={shouldReduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{
        duration: shouldReduceMotion ? 0 : MOTION_DURATIONS.ambient,
        ease: MOTION_EASE.out,
      }}
      className={`pointer-events-none absolute inset-0 overflow-hidden opacity-50 select-none sm:opacity-75 lg:opacity-100 ${
        isPaused ? 'network-paused' : ''
      }`}
      style={{
        maskImage:
          'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.05) 30%, rgba(0,0,0,0.35) 44%, black 62%, black 100%)',
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.05) 30%, rgba(0,0,0,0.35) 44%, black 62%, black 100%)',
      }}
    >
      <div className="network-fade pointer-events-none absolute inset-0">
        <div ref={scrollRef} className="network-parallax absolute inset-0">
          <div ref={parallaxRef} className="network-pointer absolute inset-0">
            {/* Resting mesh */}
            <svg
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 h-full w-full"
              focusable="false"
            >
              <g fill="none">
                <path
                  d={MESH.base}
                  stroke="var(--color-border-strong)"
                  strokeOpacity="0.34"
                  strokeWidth="1"
                />
                <path
                  d={MESH.diagonals}
                  stroke="var(--color-border-strong)"
                  strokeOpacity="0.17"
                  strokeWidth="1"
                />
              </g>

              <g>
                {NODES.map((node) => (
                  <circle
                    key={node.id}
                    cx={node.x}
                    cy={node.y}
                    r={node.major ? 2.1 : 1.2}
                    fill="var(--color-border-strong)"
                    fillOpacity={node.major ? 0.85 : 0.5}
                  />
                ))}
              </g>
            </svg>

            {/* Live packets on a handful of links, isolated so the animated stroke
            only repaints a handful of lines instead of the whole mesh. */}
            <svg
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 h-full w-full"
              focusable="false"
            >
              <g fill="none">
                {MESH.pulses.map((link) => (
                  <line
                    key={link.key}
                    x1={link.x1}
                    y1={link.y1}
                    x2={link.x2}
                    y2={link.y2}
                    stroke="var(--color-accent)"
                    strokeOpacity="0.45"
                    strokeWidth="1.1"
                    className="animate-packet-flow"
                  />
                ))}
              </g>
            </svg>

            {/* Cursor-illuminated layer */}
            <div
              ref={accentOverlayRef}
              className="network-accent absolute inset-0"
            >
              <div ref={spotlightRef} className="network-spotlight">
                <svg
                  ref={accentSvgRef}
                  viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
                  preserveAspectRatio="xMidYMid slice"
                  className="network-spotlight__mesh"
                  focusable="false"
                >
                  <g fill="none">
                    <path
                      d={MESH.base}
                      stroke="var(--color-accent)"
                      strokeOpacity="0.5"
                      strokeWidth="1.1"
                    />
                    <path
                      d={MESH.diagonals}
                      stroke="var(--color-accent-secondary)"
                      strokeOpacity="0.35"
                      strokeWidth="1"
                    />
                  </g>
                  <g>
                    {NODES.map((node) => (
                      <circle
                        key={node.id}
                        cx={node.x}
                        cy={node.y}
                        r={node.major ? 2.3 : 1.1}
                        fill={
                          node.major
                            ? 'var(--color-accent)'
                            : 'var(--color-accent-secondary)'
                        }
                        fillOpacity={node.major ? 0.9 : 0.5}
                      />
                    ))}
                  </g>
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div ref={glowRef} className="network-glow" />
      </div>
    </motion.div>
  );
}
