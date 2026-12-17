import { useEffect, useRef } from 'react';

const TRAIL_COUNT = 5;
const BURST_COUNT = 7;
const TRAIL_LIFETIME = 380;
const TRAIL_INTERVAL = 48;
const BURST_LIFETIME = 320;
const MAX_MAGNET = 6;

const NATIVE_SELECTOR = [
  "input:not([type='button']):not([type='submit']):not([type='reset']):not([type='checkbox']):not([type='radio']):not([type='range']):not([type='color']):not([type='file'])",
  'textarea',
  'select',
  "[contenteditable='true']",
  "[data-cursor='text']",
  "[data-cursor='native']",
].join(', ');

const VIEW_SELECTOR = [
  "[data-cursor='view']",
  "[data-cursor='card']",
  '.project-card',
  "a[href^='/work/']",
].join(', ');

const IMAGE_SELECTOR = "img, picture, [data-cursor='image']";

const BUTTON_SELECTOR = [
  'button',
  "[role='button']",
  "input[type='button']",
  "input[type='submit']",
  "input[type='reset']",
  "[data-cursor='button']",
].join(', ');

const LINK_SELECTOR = "a[href], [data-cursor='link']";

// Stepped 6×11 pixel arrow, tip at the top-left cell.
const ARROW_PATH =
  'M0 1H1V2H0ZM0 2H2V3H0ZM0 3H3V4H0ZM0 4H4V5H0ZM0 5H5V6H0ZM0 6H6V7H0ZM0 7H4V8H0ZM0 8H2V9H0ZM3 8H5V9H3ZM0 9H1V10H0ZM3 9H5V10H3ZM4 10H6V11H4ZM4 11H6V12H4Z';

type CursorState = 'default' | 'link' | 'button' | 'view' | 'image' | 'native';

interface HoverTarget {
  state: CursorState;
  element: Element | null;
}

function resolveHover(target: EventTarget | null): HoverTarget {
  if (!(target instanceof Element)) {
    return { state: 'default', element: null };
  }

  const native = target.closest(NATIVE_SELECTOR);
  if (native) return { state: 'native', element: native };

  const view = target.closest(VIEW_SELECTOR);
  if (view) return { state: 'view', element: view };

  const image = target.closest(IMAGE_SELECTOR);
  if (image) return { state: 'image', element: image };

  const button = target.closest(BUTTON_SELECTOR);
  if (button) return { state: 'button', element: button };

  const link = target.closest(LINK_SELECTOR);
  if (link) return { state: 'link', element: link };

  return { state: 'default', element: null };
}

interface TrailParticle {
  active: boolean;
  x: number;
  y: number;
  dx: number;
  dy: number;
  born: number;
}

interface BurstParticle {
  active: boolean;
  x: number;
  y: number;
  dx: number;
  dy: number;
  born: number;
}

/**
 * Pixel cursor: stepped orange arrow, short square-particle trail, roster of
 * contextual hover states (view pill, magnetic buttons, link pip, image
 * corners) and a small click burst.
 *
 * Pointer tracking, easing, particles and magnetism are all written straight
 * to the DOM inside one rAF loop that sleeps once everything settles, so mouse
 * movement never re-renders React. Native pointers are kept for text fields
 * and fine pointers are the only ones enhanced (touch and reduced-motion keep
 * their default cursor).
 */
export function CustomCursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (typeof window.matchMedia !== 'function') return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const root = rootRef.current;
    const cursor = cursorRef.current;
    if (!root || !cursor) return;

    const trailEls = Array.from(
      root.querySelectorAll<HTMLElement>('.pxc-trail'),
    );
    const burstEls = Array.from(
      root.querySelectorAll<HTMLElement>('.pxc-burst'),
    );

    const trails: TrailParticle[] = trailEls.map(() => ({
      active: false,
      x: 0,
      y: 0,
      dx: 0,
      dy: 0,
      born: 0,
    }));
    const bursts: BurstParticle[] = burstEls.map(() => ({
      active: false,
      x: 0,
      y: 0,
      dx: 0,
      dy: 0,
      born: 0,
    }));

    const html = document.documentElement;
    html.classList.add('has-custom-cursor');

    let targetX = -100;
    let targetY = -100;
    let posX = -100;
    let posY = -100;
    let magnetX = 0;
    let magnetY = 0;
    let magnetTargetX = 0;
    let magnetTargetY = 0;

    let visible = false;
    let state: CursorState = 'default';
    let stateEl: Element | null = null;
    let stateRect: DOMRect | null = null;
    let pressed = false;
    let lastTargetEvent: EventTarget | null = null;

    let trailIndex = 0;
    let lastTrailAt = 0;
    let raf = 0;
    let lastTime = 0;
    let scrollRaf = 0;

    const paintCursor = () => {
      cursor.style.transform = `translate3d(${(posX + magnetX).toFixed(2)}px, ${(posY + magnetY).toFixed(2)}px, 0)`;
    };

    const refreshStateRect = () => {
      stateRect =
        state === 'button' && stateEl instanceof Element
          ? stateEl.getBoundingClientRect()
          : null;
    };

    const updateMagnetism = () => {
      const rect = stateRect;
      if (state !== 'button' || !rect) {
        magnetTargetX = 0;
        magnetTargetY = 0;
        return;
      }

      if (rect.width === 0 || rect.height === 0) {
        magnetTargetX = 0;
        magnetTargetY = 0;
        return;
      }

      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      magnetTargetX = Math.max(
        -MAX_MAGNET,
        Math.min(MAX_MAGNET, (centerX - targetX) * 0.18),
      );
      magnetTargetY = Math.max(
        -MAX_MAGNET,
        Math.min(MAX_MAGNET, (centerY - targetY) * 0.18),
      );
    };

    const spawnTrail = (now: number) => {
      const slot = trailIndex;
      trailIndex = (trailIndex + 1) % trails.length;
      const particle = trails[slot];
      if (!particle) return;

      particle.active = true;
      particle.x = posX;
      particle.y = posY;
      particle.born = now;
      const direction = slot % 2 === 0 ? 1 : -1;
      particle.dx = direction * (2 + (slot % 3));
      particle.dy = -direction * (1 + (slot % 2));
    };

    const spawnBurst = (now: number) => {
      if (state === 'native') return;

      for (let i = 0; i < bursts.length; i += 1) {
        const particle = bursts[i];
        if (!particle) continue;
        const angle = (Math.PI * 2 * i) / bursts.length + 0.35;
        const distance = 15 + (i % 3) * 5;
        particle.active = true;
        particle.x = targetX;
        particle.y = targetY;
        particle.born = now;
        particle.dx = Math.cos(angle) * distance;
        particle.dy = Math.sin(angle) * distance;
      }
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = lastTime === 0 ? 16 : Math.min(now - lastTime, 34);
      lastTime = now;

      // Frame-rate independent easing: quick to respond, slightly damped.
      const follow = 1 - Math.exp(-dt * 0.024);
      posX += (targetX - posX) * follow;
      posY += (targetY - posY) * follow;

      const magnetFollow = 1 - Math.exp(-dt * 0.016);
      magnetX += (magnetTargetX - magnetX) * magnetFollow;
      magnetY += (magnetTargetY - magnetY) * magnetFollow;

      const cursorSettled =
        Math.abs(targetX - posX) < 0.05 &&
        Math.abs(targetY - posY) < 0.05 &&
        Math.abs(magnetTargetX - magnetX) < 0.05 &&
        Math.abs(magnetTargetY - magnetY) < 0.05;

      if (cursorSettled) {
        posX = targetX;
        posY = targetY;
        magnetX = magnetTargetX;
        magnetY = magnetTargetY;
      }

      paintCursor();

      const drifting =
        visible &&
        state !== 'native' &&
        Math.abs(targetX - posX) + Math.abs(targetY - posY) > 1;

      if (drifting && now - lastTrailAt >= TRAIL_INTERVAL) {
        spawnTrail(now);
        lastTrailAt = now;
      }

      let trailsAlive = false;
      for (let i = 0; i < trails.length; i += 1) {
        const element = trailEls[i];
        const particle = trails[i];
        if (!element || !particle) continue;

        if (!particle.active) continue;

        const progress = Math.max(0, (now - particle.born) / TRAIL_LIFETIME);
        if (progress >= 1) {
          particle.active = false;
          element.style.opacity = '0';
          continue;
        }

        trailsAlive = true;
        const x = particle.x + particle.dx * progress;
        const y = particle.y + particle.dy * progress;
        const scale = 1 - progress * 0.72;
        const opacity = Math.pow(1 - progress, 1.5) * 0.55;
        element.style.opacity = opacity.toFixed(3);
        element.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
      }

      let burstsAlive = false;
      for (let i = 0; i < bursts.length; i += 1) {
        const element = burstEls[i];
        const particle = bursts[i];
        if (!element || !particle) continue;

        if (!particle.active) continue;

        const progress = Math.max(0, (now - particle.born) / BURST_LIFETIME);
        if (progress >= 1) {
          particle.active = false;
          element.style.opacity = '0';
          continue;
        }

        burstsAlive = true;
        const eased = 1 - Math.pow(1 - progress, 3);
        const x = particle.x + particle.dx * eased;
        const y = particle.y + particle.dy * eased;
        const scale = 1 - progress * 0.65;
        const opacity = (1 - progress) * 0.85;
        element.style.opacity = opacity.toFixed(3);
        element.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
      }

      if (!cursorSettled || trailsAlive || burstsAlive) {
        raf = window.requestAnimationFrame(tick);
      } else {
        lastTime = 0;
      }
    };

    const kick = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(tick);
    };

    const updateHover = (eventTarget: EventTarget | null) => {
      const next = resolveHover(eventTarget);
      if (next.state === state && next.element === stateEl) return;

      state = next.state;
      stateEl = next.element;
      refreshStateRect();
      cursor.dataset.state = state;
      updateMagnetism();
      kick();
    };

    const setVisible = (next: boolean) => {
      if (visible === next) return;
      visible = next;
      cursor.dataset.visible = next ? 'true' : 'false';
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;

      targetX = event.clientX;
      targetY = event.clientY;

      if (!visible) {
        posX = targetX;
        posY = targetY;
        magnetX = 0;
        magnetY = 0;
        setVisible(true);
      }

      if (event.target !== lastTargetEvent) {
        lastTargetEvent = event.target;
        updateHover(event.target);
      }
      updateMagnetism();
      kick();
    };

    const handlePointerOver = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      lastTargetEvent = event.target;
      updateHover(event.target);
      kick();
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || event.button !== 0) return;

      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        posX = targetX;
        posY = targetY;
        magnetX = 0;
        magnetY = 0;
        setVisible(true);
      }

      lastTargetEvent = event.target;
      updateHover(event.target);
      refreshStateRect();
      updateMagnetism();

      pressed = true;
      cursor.dataset.pressed = 'true';
      spawnBurst(performance.now());
      kick();
    };

    const releasePress = () => {
      if (!pressed) return;
      pressed = false;
      cursor.dataset.pressed = 'false';
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      releasePress();
    };

    const handleLeave = () => {
      releasePress();
      if (!visible) return;

      setVisible(false);
      state = 'default';
      stateEl = null;
      stateRect = null;
      lastTargetEvent = null;
      cursor.dataset.state = 'default';
      magnetTargetX = 0;
      magnetTargetY = 0;
      kick();
    };

    const handleScroll = () => {
      if (scrollRaf || !visible) return;
      scrollRaf = window.requestAnimationFrame(() => {
        scrollRaf = 0;
        if (!visible) return;
        const under = document.elementFromPoint(targetX, targetY);
        lastTargetEvent = under;
        updateHover(under);
        refreshStateRect();
        updateMagnetism();
        kick();
      });
    };

    window.addEventListener('pointermove', handlePointerMove, {
      passive: true,
    });
    window.addEventListener('pointerover', handlePointerOver, {
      passive: true,
    });
    window.addEventListener('pointerdown', handlePointerDown, {
      passive: true,
    });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerUp, {
      passive: true,
    });
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('pointerleave', handleLeave);
    window.addEventListener('blur', handleLeave);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf);
      html.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerover', handlePointerOver);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('pointerleave', handleLeave);
      window.removeEventListener('blur', handleLeave);
    };
  }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className="pxc">
      {Array.from({ length: TRAIL_COUNT }, (_, index) => (
        <span key={`pxc-trail-${index}`} className="pxc-trail" />
      ))}
      {Array.from({ length: BURST_COUNT }, (_, index) => (
        <span key={`pxc-burst-${index}`} className="pxc-burst" />
      ))}

      <div
        ref={cursorRef}
        className="pxc-cursor"
        data-state="default"
        data-visible="false"
        data-pressed="false"
      >
        <span className="pxc-frame-img">
          <span />
          <span />
          <span />
          <span />
        </span>

        <svg
          className="pxc-arrow"
          viewBox="0 1 6 11"
          width="12"
          height="19"
          shapeRendering="crispEdges"
          aria-hidden="true"
          focusable="false"
        >
          <path
            fill="currentColor"
            stroke="#090909"
            strokeWidth="0.6"
            strokeLinejoin="miter"
            paintOrder="stroke"
            d={ARROW_PATH}
          />
        </svg>

        <span className="pxc-link-pip" />

        <span className="pxc-pill">
          <span>VIEW</span>
          <span className="pxc-pill-arrow">↗</span>
        </span>
      </div>
    </div>
  );
}
