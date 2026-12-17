import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { useReducedMotion } from '../../lib/motion';
import { TerminalHeader } from './TerminalHeader';
import { TerminalInput } from './TerminalInput';
import { TerminalOutput } from './TerminalOutput';
import { TerminalSuggestions } from './TerminalSuggestions';
import {
  SUGGESTED_COMMANDS,
  completeInput,
  getCompletions,
  runCommand,
} from './commands';
import type { TerminalBlock, TerminalEntry } from './types';
import './Terminal.css';

const MAX_HISTORY = 30;
const PROMPT_TITLE = 'ronak@portfolio — zsh';

type TerminalWindowState =
  'open' | 'minimized' | 'maximized' | 'closing' | 'closed';

const CLOSE_TRANSITION_MS = 220;

let entrySequence = 0;

function createEntry(command: string, blocks: TerminalBlock[]): TerminalEntry {
  entrySequence += 1;
  return {
    id: `terminal-entry-${entrySequence}`,
    command,
    blocks,
  };
}

function focusAtEnd(field: HTMLInputElement, value: string) {
  const apply = () => {
    field.focus();
    field.setSelectionRange(value.length, value.length);
  };

  if (typeof window !== 'undefined' && window.requestAnimationFrame) {
    window.requestAnimationFrame(apply);
  } else {
    apply();
  }
}

export function Terminal() {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const [entries, setEntries] = useState<TerminalEntry[]>(() => [
    createEntry('whoami', runCommand('whoami').blocks),
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [draft, setDraft] = useState('');
  const [windowState, setWindowState] = useState<TerminalWindowState>('open');

  const terminalRef = useRef<HTMLElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);

  const minimized = windowState === 'minimized';
  const maximized = windowState === 'maximized';
  const closing = windowState === 'closing';
  const closed = windowState === 'closed';

  // Keep the newest output visible without scrolling the page itself. When a
  // command produces a result taller than the window, align the start of that
  // result so the visitor reads from the top instead of landing at the bottom.
  useEffect(() => {
    const container = outputRef.current;
    if (!container) return;

    const lastEntry = container.querySelector<HTMLElement>(
      '.terminal__entry:last-child',
    );
    let target = container.scrollHeight;

    if (lastEntry) {
      const containerRect = container.getBoundingClientRect();
      const entryRect = lastEntry.getBoundingClientRect();
      const entryTop =
        entryRect.top - containerRect.top + container.scrollTop - 12;
      if (entryRect.height > container.clientHeight - 24) {
        target = Math.max(entryTop, 0);
      }
    }

    const behavior: ScrollBehavior = shouldReduceMotion ? 'auto' : 'smooth';
    if (typeof container.scrollTo === 'function') {
      container.scrollTo({ top: target, behavior });
    } else {
      container.scrollTop = target;
    }
  }, [entries, windowState, shouldReduceMotion]);

  // Clicking anywhere in the terminal focuses the prompt unless the visitor
  // clicked an interactive control inside the output.
  useEffect(() => {
    const root = terminalRef.current;
    if (!root) return;

    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest('a, button, input, label, select, textarea')) return;
      inputRef.current?.focus();
    };

    root.addEventListener('click', handleClick);
    return () => root.removeEventListener('click', handleClick);
  }, []);

  const clearTerminal = useCallback(() => {
    setEntries([]);
    setHistoryIndex(-1);
  }, []);

  const executeCommand = useCallback(
    (rawCommand: string) => {
      const trimmed = rawCommand.trim();
      setInput('');
      setHistoryIndex(-1);
      setDraft('');

      if (!trimmed) return;

      setHistory((previous) => {
        if (previous[0] === trimmed) return previous;
        return [trimmed, ...previous].slice(0, MAX_HISTORY);
      });

      const result = runCommand(trimmed);

      if (result.clear) {
        setEntries([]);
        return;
      }

      setEntries((previous) => [
        ...previous,
        createEntry(trimmed, result.blocks),
      ]);

      if (result.action?.type === 'navigate') {
        navigate(result.action.to);
      } else if (result.action?.type === 'open') {
        try {
          window.open(result.action.href, '_blank', 'noopener,noreferrer');
        } catch {
          // The output keeps a clickable link as a fallback.
        }
      }
    },
    [navigate],
  );

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setInput(event.target.value);
      if (historyIndex !== -1) setHistoryIndex(-1);
    },
    [historyIndex],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        executeCommand(input);
        return;
      }

      if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (history.length === 0) return;

        if (historyIndex === -1) setDraft(input);
        const nextIndex = Math.min(historyIndex + 1, history.length - 1);
        const nextValue = history[nextIndex];
        setHistoryIndex(nextIndex);
        setInput(nextValue);
        focusAtEnd(event.currentTarget, nextValue);
        return;
      }

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        if (historyIndex === -1) return;

        const nextIndex = historyIndex - 1;
        if (nextIndex < 0) {
          setHistoryIndex(-1);
          setInput(draft);
          focusAtEnd(event.currentTarget, draft);
          return;
        }

        const nextValue = history[nextIndex];
        setHistoryIndex(nextIndex);
        setInput(nextValue);
        focusAtEnd(event.currentTarget, nextValue);
        return;
      }

      if (event.key === 'Tab') {
        if (input.trim().length === 0) return;
        const completions = getCompletions(input);
        if (completions.length === 0) return;

        event.preventDefault();
        const completed = completeInput(input);
        if (completed === null) return;
        setInput(completed);
        setHistoryIndex(-1);
        focusAtEnd(event.currentTarget, completed);
        return;
      }

      if (event.key === 'ArrowRight' && input.trim().length > 0) {
        const field = event.currentTarget;
        const caretAtEnd =
          field.selectionStart === field.selectionEnd &&
          field.selectionStart === input.length;
        if (!caretAtEnd) return;

        const completed = completeInput(input);
        if (completed === null || completed === input) return;

        event.preventDefault();
        setInput(completed);
        setHistoryIndex(-1);
        focusAtEnd(field, completed);
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'l') {
        event.preventDefault();
        clearTerminal();
      }
    },
    [clearTerminal, draft, executeCommand, history, historyIndex, input],
  );

  const runSuggestedCommand = useCallback(
    (command: string) => {
      executeCommand(command);
      if (inputRef.current) focusAtEnd(inputRef.current, '');
    },
    [executeCommand],
  );

  const handleSectionNavigate = useCallback(
    (sectionId: string) => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({
          behavior: shouldReduceMotion ? 'auto' : 'smooth',
          block: 'start',
        });
        try {
          window.history.replaceState(null, '', `#${sectionId}`);
        } catch {
          // Scrolling still worked; URL hash is only a convenience.
        }
        return;
      }

      navigate(`/#${sectionId}`);
    },
    [navigate, shouldReduceMotion],
  );

  const focusPrompt = useCallback(() => {
    const apply = () => {
      const field = inputRef.current;
      if (!field) return;
      field.focus();
      field.setSelectionRange(field.value.length, field.value.length);
    };

    if (typeof window !== 'undefined' && window.requestAnimationFrame) {
      window.requestAnimationFrame(apply);
    } else {
      apply();
    }
  }, []);

  // Let the window play its close animation before swapping to the launcher.
  useEffect(() => {
    if (windowState !== 'closing') return;

    const timer = window.setTimeout(() => {
      setWindowState('closed');
      const apply = () => launcherRef.current?.focus();
      if (window.requestAnimationFrame) {
        window.requestAnimationFrame(apply);
      } else {
        apply();
      }
    }, CLOSE_TRANSITION_MS);

    return () => window.clearTimeout(timer);
  }, [windowState]);

  const handleCloseTerminal = useCallback(() => {
    if (shouldReduceMotion) {
      setWindowState('closed');
      const apply = () => launcherRef.current?.focus();
      if (typeof window !== 'undefined' && window.requestAnimationFrame) {
        window.requestAnimationFrame(apply);
      } else {
        apply();
      }
      return;
    }

    if (
      document.activeElement instanceof HTMLElement &&
      terminalRef.current?.contains(document.activeElement)
    ) {
      document.activeElement.blur();
    }
    setWindowState('closing');
  }, [shouldReduceMotion]);

  const handleOpenTerminal = useCallback(() => {
    setWindowState('open');
    focusPrompt();
  }, [focusPrompt]);

  const handleMinimizeTerminal = useCallback(() => {
    if (windowState === 'minimized') {
      setWindowState('open');
      focusPrompt();
      return;
    }
    setWindowState('minimized');
  }, [focusPrompt, windowState]);

  const handleMaximizeTerminal = useCallback(() => {
    if (windowState === 'maximized') {
      setWindowState('open');
      focusPrompt();
      return;
    }
    setWindowState('maximized');
    focusPrompt();
  }, [focusPrompt, windowState]);

  if (closed) {
    return (
      <section
        ref={terminalRef}
        className="terminal terminal--closed"
        aria-label="Interactive portfolio terminal"
      >
        <button
          ref={launcherRef}
          type="button"
          className="terminal__launcher"
          aria-label="Open terminal"
          onClick={handleOpenTerminal}
        >
          <span className="terminal__launcher-dots" aria-hidden="true">
            <span className="terminal__launcher-dot terminal__launcher-dot--close" />
            <span className="terminal__launcher-dot terminal__launcher-dot--min" />
            <span className="terminal__launcher-dot terminal__launcher-dot--max" />
          </span>
          <span className="terminal__launcher-title">{PROMPT_TITLE}</span>
          <span className="terminal__launcher-action">Open terminal</span>
        </button>
      </section>
    );
  }

  return (
    <section
      ref={terminalRef}
      className={[
        'terminal',
        minimized && 'terminal--minimized',
        maximized && 'terminal--maximized',
        closing && 'terminal--closing',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label="Interactive portfolio terminal"
    >
      <TerminalHeader
        title={PROMPT_TITLE}
        minimized={minimized}
        maximized={maximized}
        onClose={handleCloseTerminal}
        onMinimize={handleMinimizeTerminal}
        onMaximize={handleMaximizeTerminal}
      />

      {!minimized && (
        <>
          <div ref={outputRef} className="terminal__output" data-cursor="text">
            <TerminalOutput
              entries={entries}
              onRunCommand={runSuggestedCommand}
              onSectionNavigate={handleSectionNavigate}
            />
          </div>

          <TerminalInput
            ref={inputRef}
            value={input}
            reduceMotion={shouldReduceMotion}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
          />

          <TerminalSuggestions
            commands={SUGGESTED_COMMANDS}
            onSelect={runSuggestedCommand}
          />
        </>
      )}
    </section>
  );
}

export default Terminal;
