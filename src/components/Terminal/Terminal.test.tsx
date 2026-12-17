import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Terminal } from './Terminal';

function LocationDisplay() {
  const location = useLocation();
  return (
    <output data-testid="location">
      {location.pathname}
      {location.hash}
    </output>
  );
}

function renderTerminal() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Terminal />
      <LocationDisplay />
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Terminal', () => {
  it('shows the welcome message, prompt, title and clickable suggestions', () => {
    renderTerminal();

    expect(screen.getByText('ronak@portfolio — zsh')).toBeInTheDocument();
    expect(screen.getByText("Hey, I'm Ronak Das.")).toBeInTheDocument();
    expect(
      screen.getByText(
        'Computer Engineering student exploring Cloud Computing, DevOps and Software Engineering.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Welcome to my portfolio terminal/),
    ).toBeInTheDocument();

    for (const name of ['about', 'projects', 'skills']) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument();
    }
  });

  it('executes commands by typing and by clicking suggestions', async () => {
    const user = userEvent.setup();
    renderTerminal();

    const input = screen.getByLabelText('Terminal command input');
    await user.type(input, 'whoami{Enter}');
    expect(screen.getAllByText("Hey, I'm Ronak Das.")).toHaveLength(2);
    expect(input).toHaveValue('');

    await user.click(screen.getByRole('button', { name: 'projects' }));
    expect(screen.getByText('Stock-X')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /View Stock-X details/i }),
    ).toHaveAttribute('href', '/work/stock-x');
    expect(screen.getAllByText(/PostgreSQL/).length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: 'about' }));
    expect(
      screen.getByText(
        /Systems-first engineering|Computer Engineering student drawn/i,
      ),
    ).toBeInTheDocument();
  });

  it('supports history navigation, Tab autocomplete, Ctrl+L and unknown commands', async () => {
    const user = userEvent.setup();
    renderTerminal();

    const input = screen.getByLabelText('Terminal command input');
    await user.type(input, 'about{Enter}');
    await user.type(input, 'projects{Enter}');

    await user.keyboard('{ArrowUp}');
    expect(input).toHaveValue('projects');
    await user.keyboard('{ArrowUp}');
    expect(input).toHaveValue('about');
    await user.keyboard('{ArrowDown}');
    expect(input).toHaveValue('projects');

    await user.clear(input);
    await user.type(input, 'pro');
    await user.keyboard('{ArrowRight}');
    expect(input).toHaveValue('projects');

    await user.clear(input);
    await user.type(input, 'ski');
    await user.keyboard('{Tab}');
    expect(input).toHaveValue('skills');

    await user.clear(input);
    await user.type(input, 'definitelynotacommand{Enter}');
    expect(
      screen.getByText(/command not found: definitelynotacommand/i),
    ).toBeInTheDocument();

    await user.keyboard('{Control>}l{/Control}');
    const log = screen.getByRole('log', { name: 'Terminal output' });
    expect(
      within(log).queryByText(/command not found/i),
    ).not.toBeInTheDocument();
    expect(log).toBeEmptyDOMElement();
  });

  it('opens the resume PDF and shows a clickable fallback link', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    const user = userEvent.setup();
    renderTerminal();

    const input = screen.getByLabelText('Terminal command input');
    await user.type(input, 'resume{Enter}');

    expect(openSpy).toHaveBeenCalledWith(
      '/resume.pdf',
      '_blank',
      'noopener,noreferrer',
    );
    const link = screen.getByRole('link', { name: /Open resume PDF/i });
    expect(link).toHaveAttribute('href', '/resume.pdf');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('navigates to the Stock-X case study with open stock-x', async () => {
    const user = userEvent.setup();
    renderTerminal();

    const input = screen.getByLabelText('Terminal command input');
    await user.type(input, 'open stock-x{Enter}');

    expect(screen.getByTestId('location')).toHaveTextContent('/work/stock-x');
  });

  it('scrolls to portfolio sections from output links', async () => {
    const scrollSpy = vi.spyOn(Element.prototype, 'scrollIntoView');
    const anchor = document.createElement('div');
    anchor.id = 'about';
    document.body.appendChild(anchor);

    const user = userEvent.setup();
    renderTerminal();

    await user.click(screen.getByRole('button', { name: 'about' }));
    await user.click(screen.getByRole('link', { name: /Open About section/i }));
    expect(scrollSpy).toHaveBeenCalled();

    anchor.remove();
  });

  it('supports close, minimize and maximize window controls', async () => {
    const user = userEvent.setup();
    const { container } = renderTerminal();
    const terminal = container.querySelector('.terminal');

    await user.click(screen.getByRole('button', { name: 'Minimize terminal' }));
    const restoreMinimized = screen.getByRole('button', {
      name: 'Restore terminal',
    });
    expect(restoreMinimized).toHaveAttribute('aria-pressed', 'true');
    expect(terminal).toHaveClass('terminal--minimized');
    expect(
      screen.queryByLabelText('Terminal command input'),
    ).not.toBeInTheDocument();

    await user.click(restoreMinimized);
    expect(screen.getByLabelText('Terminal command input')).toBeInTheDocument();
    expect(terminal).not.toHaveClass('terminal--minimized');

    await user.click(screen.getByRole('button', { name: 'Maximize terminal' }));
    expect(terminal).toHaveClass('terminal--maximized');
    const restoreMaximized = screen.getByRole('button', {
      name: 'Restore terminal',
    });
    expect(restoreMaximized).toHaveAttribute('aria-pressed', 'true');

    await user.click(restoreMaximized);
    expect(terminal).not.toHaveClass('terminal--maximized');
    expect(screen.getByLabelText('Terminal command input')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close terminal' }));
    expect(terminal).toHaveClass('terminal--closing');
    await waitFor(() => {
      expect(
        screen.queryByLabelText('Terminal command input'),
      ).not.toBeInTheDocument();
    });
    expect(
      screen.queryByRole('button', { name: 'Close terminal' }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open terminal' }));
    expect(screen.getByLabelText('Terminal command input')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Close terminal' }),
    ).toBeInTheDocument();
  });

  it('cycles a non-executing ghost hint in an empty prompt', () => {
    vi.useFakeTimers();
    const { container } = renderTerminal();
    const input = screen.getByLabelText('Terminal command input');

    expect(container.querySelector('.terminal__ghost')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1020);
    });

    const ghost = container.querySelector('.terminal__ghost');
    expect(ghost).toBeInTheDocument();
    expect(ghost?.textContent).toBe('help');
    expect(container.querySelectorAll('.terminal__entry')).toHaveLength(1);

    fireEvent.change(input, { target: { value: 'a' } });
    expect(container.querySelector('.terminal__ghost')).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: '' } });
    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(container.querySelector('.terminal__ghost')).toBeInTheDocument();
  });

  it('has zero axe accessibility violations', async () => {
    const { container } = renderTerminal();
    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
