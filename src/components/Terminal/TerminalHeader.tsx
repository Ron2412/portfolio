import { memo } from 'react';

interface TerminalHeaderProps {
  title: string;
  minimized: boolean;
  maximized: boolean;
  onClose: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
}

export const TerminalHeader = memo(function TerminalHeader({
  title,
  minimized,
  maximized,
  onClose,
  onMinimize,
  onMaximize,
}: TerminalHeaderProps) {
  return (
    <div className="terminal__header">
      <div className="terminal__controls">
        <button
          type="button"
          className="terminal__control terminal__control--close"
          aria-label="Close terminal"
          onClick={onClose}
        />
        <button
          type="button"
          className="terminal__control terminal__control--min"
          aria-label={minimized ? 'Restore terminal' : 'Minimize terminal'}
          aria-pressed={minimized}
          onClick={onMinimize}
        />
        <button
          type="button"
          className="terminal__control terminal__control--max"
          aria-label={maximized ? 'Restore terminal' : 'Maximize terminal'}
          aria-pressed={maximized}
          onClick={onMaximize}
        />
      </div>

      <p className="terminal__title">{title}</p>
    </div>
  );
});
