import { forwardRef, useEffect, useState } from 'react';
import type { ChangeEvent, KeyboardEvent } from 'react';
import { GHOST_COMMANDS } from './commands';

const GHOST_START_DELAY = 800;
const GHOST_TYPE_INTERVAL = 70;
const GHOST_HOLD = 1500;
const GHOST_DELETE_INTERVAL = 35;
const GHOST_GAP = 350;

interface TerminalInputProps {
  value: string;
  reduceMotion: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}

export const TerminalInput = forwardRef<HTMLInputElement, TerminalInputProps>(
  function TerminalInput({ value, reduceMotion, onChange, onKeyDown }, ref) {
    const [ghost, setGhost] = useState('');
    const isEmpty = value.length === 0;

    // Cycle command names through the empty prompt as a hint. Nothing runs:
    // typing pauses the loop, and clearing the input resumes it from the start.
    useEffect(() => {
      if (!isEmpty) {
        setGhost('');
        return;
      }

      if (reduceMotion) {
        setGhost(GHOST_COMMANDS[0]);
        return;
      }

      let cancelled = false;
      let commandIndex = 0;
      let typedLength = 0;
      let deleting = false;
      let timer: number | undefined;

      const schedule = (step: () => void, delay: number) => {
        timer = window.setTimeout(step, delay);
      };

      const tick = () => {
        if (cancelled) return;

        if (document.visibilityState === 'hidden') {
          schedule(tick, 700);
          return;
        }

        const command = GHOST_COMMANDS[commandIndex];

        if (!deleting) {
          typedLength += 1;
          setGhost(command.slice(0, typedLength));

          if (typedLength < command.length) {
            schedule(tick, GHOST_TYPE_INTERVAL);
            return;
          }

          deleting = true;
          schedule(tick, GHOST_HOLD);
          return;
        }

        typedLength -= 1;
        setGhost(command.slice(0, Math.max(typedLength, 0)));

        if (typedLength > 0) {
          schedule(tick, GHOST_DELETE_INTERVAL);
          return;
        }

        deleting = false;
        commandIndex = (commandIndex + 1) % GHOST_COMMANDS.length;
        schedule(tick, GHOST_GAP);
      };

      schedule(tick, GHOST_START_DELAY);

      return () => {
        cancelled = true;
        if (timer !== undefined) window.clearTimeout(timer);
      };
    }, [isEmpty, reduceMotion]);

    const showGhost = isEmpty && ghost.length > 0;

    return (
      <div className="terminal__prompt-line">
        <span className="terminal__prompt" aria-hidden="true">
          ronak@portfolio ~ %
        </span>
        <div className="terminal__input-wrap">
          {showGhost && (
            <span className="terminal__ghost" aria-hidden="true">
              {ghost}
              <span className="terminal__ghost-caret" />
            </span>
          )}
          <input
            ref={ref}
            id="portfolio-terminal-input"
            className={`terminal__input${
              showGhost ? 'terminal__input--ghost' : ''
            }`}
            type="text"
            value={value}
            onChange={onChange}
            onKeyDown={onKeyDown}
            aria-label="Terminal command input"
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
          />
        </div>
      </div>
    );
  },
);
