import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CustomCursor } from './CustomCursor';

function stubMatchMedia(matches: (query: string) => boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: matches(query),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

const hasCursorClass = () =>
  document.documentElement.classList.contains('has-custom-cursor');

afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.classList.remove('has-custom-cursor');
});

describe('CustomCursor', () => {
  it('renders decorative cursor layers with the contextual view pill', () => {
    const { container } = render(<CustomCursor />);

    const root = container.querySelector('.pxc');
    expect(root).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('.pxc-pill')?.textContent).toBe('VIEW↗');
    expect(container.querySelectorAll('.pxc-trail')).toHaveLength(5);
    expect(container.querySelectorAll('.pxc-burst')).toHaveLength(7);
  });

  it('stays disabled when pointer capabilities are unavailable', () => {
    render(<CustomCursor />);
    expect(hasCursorClass()).toBe(false);
  });

  it('stays disabled on coarse pointers', () => {
    stubMatchMedia((query) => query === '(pointer: coarse)');
    render(<CustomCursor />);
    expect(hasCursorClass()).toBe(false);
  });

  it('respects prefers-reduced-motion', () => {
    stubMatchMedia(
      (query) =>
        query === '(pointer: fine)' ||
        query === '(prefers-reduced-motion: reduce)',
    );
    render(<CustomCursor />);
    expect(hasCursorClass()).toBe(false);
  });

  it('activates for fine pointers and cleans up on unmount', () => {
    stubMatchMedia((query) => query === '(pointer: fine)');
    const { unmount } = render(<CustomCursor />);

    expect(hasCursorClass()).toBe(true);
    unmount();
    expect(hasCursorClass()).toBe(false);
  });
});
