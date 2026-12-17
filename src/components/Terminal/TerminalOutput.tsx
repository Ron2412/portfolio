import { memo } from 'react';
import { Link } from 'react-router-dom';
import type { TerminalBlock, TerminalEntry } from './types';

interface TerminalOutputProps {
  entries: TerminalEntry[];
  onRunCommand: (command: string) => void;
  onSectionNavigate: (sectionId: string) => void;
}

function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

function renderBlock(
  block: TerminalBlock,
  key: string,
  onRunCommand: (command: string) => void,
  onSectionNavigate: (sectionId: string) => void,
) {
  switch (block.kind) {
    case 'text':
      return (
        <p
          key={key}
          className={`terminal__text${
            block.tone && block.tone !== 'default'
              ? ` terminal__text--${block.tone}`
              : ''
          }`}
        >
          {block.text}
        </p>
      );

    case 'section-link':
      return (
        <a
          key={key}
          href={`/#${block.sectionId}`}
          className="terminal__section-link"
          onClick={(event) => {
            event.preventDefault();
            onSectionNavigate(block.sectionId);
          }}
        >
          <span>{block.label}</span>
          <span aria-hidden="true">↓</span>
        </a>
      );

    case 'link':
      return (
        <a
          key={key}
          href={block.href}
          className="terminal__link"
          target={block.external ? '_blank' : undefined}
          rel={block.external ? 'noopener noreferrer' : undefined}
        >
          <span>{block.label}</span>
          {block.value && (
            <span className="terminal__link-value">{block.value}</span>
          )}
          {block.external && <span aria-hidden="true">↗</span>}
        </a>
      );

    case 'help':
      return (
        <ul key={key} className="terminal__cmd-list">
          {block.items.map((item) => (
            <li key={item.usage}>
              <button
                type="button"
                className="terminal__cmd-button"
                onClick={() => onRunCommand(item.command)}
              >
                <span className="terminal__cmd-name">{item.usage}</span>
                <span className="terminal__cmd-desc">{item.description}</span>
              </button>
            </li>
          ))}
        </ul>
      );

    case 'projects':
      return (
        <ul key={key} className="terminal__projects">
          {block.projects.map((project) => (
            <li key={project.id} className="terminal__project">
              <div className="terminal__project-head">
                <span className="terminal__project-title">{project.title}</span>
                <span
                  className={`terminal__project-status terminal__project-status--${project.status}`}
                >
                  {project.status === 'in-progress'
                    ? 'in progress'
                    : 'completed'}
                </span>
              </div>
              <p className="terminal__project-summary">{project.summary}</p>
              <ul
                className="terminal__tags"
                aria-label={`Technologies used in ${project.title}`}
              >
                {project.tags.map((tag) => (
                  <li key={tag} className="terminal__tag">
                    {tag}
                  </li>
                ))}
              </ul>
              <Link
                to={`/work/${project.id}`}
                className="terminal__project-link"
              >
                <span>View {project.title} details</span>
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      );

    case 'skills':
      return (
        <dl key={key} className="terminal__skills">
          {block.groups.map((group) => (
            <div key={group.id} className="terminal__skill-group">
              <dt className="terminal__skill-title">{group.title}</dt>
              <dd className="terminal__skill-items">
                <ul
                  className="terminal__tags"
                  aria-label={`${group.title} skills`}
                >
                  {group.skills.map((skill) => (
                    <li key={skill} className="terminal__tag">
                      {skill}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      );

    case 'experience':
      return (
        <ol key={key} className="terminal__experience">
          {block.items.map((item) => (
            <li key={item.id} className="terminal__exp-item">
              <div className="terminal__exp-head">
                <span className="terminal__exp-role">{item.role}</span>
                <span className="terminal__exp-period">{item.period}</span>
              </div>
              <p className="terminal__exp-org">{item.organization}</p>
              <p className="terminal__exp-summary">{item.summary}</p>
            </li>
          ))}
        </ol>
      );

    case 'education':
      return (
        <dl key={key} className="terminal__education">
          <div className="terminal__education-row">
            <dt>Degree</dt>
            <dd>{block.education.degree}</dd>
          </div>
          <div className="terminal__education-row">
            <dt>Institution</dt>
            <dd>{block.education.institution}</dd>
          </div>
          <div className="terminal__education-row">
            <dt>Status</dt>
            <dd>{block.education.status}</dd>
          </div>
          <div className="terminal__education-row">
            <dt>Focus</dt>
            <dd>{block.education.focus.join(' · ')}</dd>
          </div>
          <div className="terminal__education-row">
            <dt>Coursework</dt>
            <dd>{block.education.coursework.join(' · ')}</dd>
          </div>
        </dl>
      );

    case 'contact':
      return (
        <ul key={key} className="terminal__contact">
          {block.links.map((link) => {
            const external = isExternalHref(link.href);
            return (
              <li key={link.id}>
                <a
                  href={link.href}
                  className="terminal__contact-link"
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                >
                  <span className="terminal__contact-label">
                    {link.label}
                    {external && (
                      <span aria-hidden="true" className="terminal__ext-mark">
                        {' '}
                        ↗
                      </span>
                    )}
                  </span>
                  <span className="terminal__contact-value">{link.value}</span>
                </a>
              </li>
            );
          })}
        </ul>
      );

    case 'profile':
      return (
        <dl key={key} className="terminal__profile">
          {block.rows.map((row) => (
            <div key={row.label} className="terminal__profile-row">
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      );
  }
}

export const TerminalOutput = memo(function TerminalOutput({
  entries,
  onRunCommand,
  onSectionNavigate,
}: TerminalOutputProps) {
  return (
    <div
      className="terminal__log"
      role="log"
      aria-live="polite"
      aria-label="Terminal output"
    >
      {entries.map((entry) => (
        <div key={entry.id} className="terminal__entry">
          <div className="terminal__command-line">
            <span className="terminal__prompt" aria-hidden="true">
              ronak@portfolio ~ %
            </span>
            <span className="terminal__command-text">{entry.command}</span>
          </div>
          {entry.blocks.length > 0 && (
            <div className="terminal__blocks">
              {entry.blocks.map((block, index) =>
                renderBlock(
                  block,
                  `${entry.id}-${block.kind}-${index}`,
                  onRunCommand,
                  onSectionNavigate,
                ),
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
});
