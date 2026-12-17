import { memo } from 'react';

interface TerminalSuggestionsProps {
  commands: readonly string[];
  onSelect: (command: string) => void;
}

export const TerminalSuggestions = memo(function TerminalSuggestions({
  commands,
  onSelect,
}: TerminalSuggestionsProps) {
  return (
    <div
      className="terminal__suggestions"
      role="group"
      aria-label="Command suggestions"
    >
      <span className="terminal__suggestions-label" aria-hidden="true">
        try
      </span>
      {commands.map((command) => (
        <button
          key={command}
          type="button"
          className="terminal__suggestion"
          onClick={() => onSelect(command)}
        >
          <span className="terminal__suggestion-mark" aria-hidden="true">
            ›
          </span>
          {command}
        </button>
      ))}
    </div>
  );
});
