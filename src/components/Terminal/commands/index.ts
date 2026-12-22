import {
  aboutContent,
  contactLinks,
  education,
  experienceItems,
  focusAreas,
  projects,
  skillGroups,
} from '../../../data/portfolio';
import { siteMeta } from '../../../data/site';
import type { CommandDefinition, CommandResult, TerminalBlock } from '../types';

/** Commands cycled through the empty prompt as a typing placeholder hint. */
export const GHOST_COMMANDS = [
  'help',
  'projects',
  'about',
  'skills',
  'experience',
  'contact',
] as const;

/** Commands shown as one-click suggestions below the prompt. */
export const SUGGESTED_COMMANDS = [
  'about',
  'projects',
  'skills',
  'experience',
  'contact',
  'help',
] as const;

const WHOAMI_GREETING = `Hey, I'm ${siteMeta.name}.`;
const WHOAMI_TAGLINE =
  'Computer Engineering student exploring Cloud Computing, DevOps and Software Engineering.';
const WHOAMI_WELCOME =
  "Welcome to my portfolio terminal. Type 'help' to explore or use the suggestions below.";

function text(
  value: string,
  tone?: Extract<TerminalBlock, { kind: 'text' }>['tone'],
): TerminalBlock {
  return { kind: 'text', text: value, tone };
}

function error(message: string): CommandResult {
  return { blocks: [text(message, 'error')] };
}

function sectionLink(sectionId: string, label: string): TerminalBlock {
  return { kind: 'section-link', sectionId, label };
}

function helpResult(): CommandResult {
  return {
    blocks: [
      {
        kind: 'help',
        items: COMMANDS.filter((command) => !command.hidden).map((command) => ({
          command: command.name === 'open' ? 'open stock-x' : command.name,
          usage: command.usage,
          description: command.description,
        })),
      },
    ],
  };
}

function projectsResult(args: string[]): CommandResult {
  const unknownOption = args.find((arg) => arg !== '--all');
  if (unknownOption) {
    return error(
      `projects: unknown option '${unknownOption}'. Usage: projects [--all]`,
    );
  }

  const showAll = args.includes('--all');
  const visibleProjects = showAll
    ? projects
    : projects.filter((project) => project.featured);

  const blocks: TerminalBlock[] = [
    text(showAll ? 'All projects' : 'Featured projects', 'muted'),
    { kind: 'projects', projects: visibleProjects },
  ];

  if (!showAll && visibleProjects.length < projects.length) {
    blocks.push(text("Run 'projects --all' to list every project.", 'muted'));
  }

  blocks.push(sectionLink('work', 'View Selected Work'));
  return { blocks };
}

function openResult(args: string[]): CommandResult {
  if (args.length === 0) {
    return error("open: specify a project, for example 'open stock-x'.");
  }

  const requested = args.join('-').toLowerCase();
  const project = projects.find(
    (item) =>
      item.id.toLowerCase() === requested ||
      item.title.toLowerCase() === args.join(' ').toLowerCase(),
  );

  if (!project) {
    return error(
      `open: unknown project '${args.join(' ')}'. Run 'projects' to see available projects.`,
    );
  }

  return {
    blocks: [text(`Opening ${project.title}…`, 'muted'), text(project.summary)],
    action: { type: 'navigate', to: `/work/${project.id}` },
  };
}

function levenshtein(a: string, b: string): number {
  const previous = Array.from({ length: b.length + 1 }, (_, index) => index);

  for (let row = 1; row <= a.length; row += 1) {
    let diagonal = previous[0];
    previous[0] = row;

    for (let col = 1; col <= b.length; col += 1) {
      const above = previous[col];
      const cost = a[row - 1] === b[col - 1] ? 0 : 1;
      previous[col] = Math.min(
        previous[col] + 1,
        previous[col - 1] + 1,
        diagonal + cost,
      );
      diagonal = above;
    }
  }

  return previous[b.length];
}

function closestCommand(input: string): string | null {
  if (input.length < 2) return null;
  let best: { name: string; distance: number } | null = null;

  for (const command of COMMANDS) {
    if (command.hidden) continue;
    const distance = levenshtein(input, command.name);
    if (distance <= 2 && (!best || distance < best.distance)) {
      best = { name: command.name, distance };
    }
  }

  return best?.name ?? null;
}

export const COMMANDS: CommandDefinition[] = [
  {
    name: 'help',
    usage: 'help',
    description: 'List available commands',
    run: helpResult,
  },
  {
    name: 'whoami',
    usage: 'whoami',
    description: 'Short personal introduction',
    run: () => ({
      blocks: [
        text(WHOAMI_GREETING),
        text(WHOAMI_TAGLINE),
        text(WHOAMI_WELCOME, 'muted'),
      ],
    }),
  },
  {
    name: 'about',
    usage: 'about',
    description: 'Personal background',
    run: () => ({
      blocks: [
        ...aboutContent.paragraphs.map((paragraph) => text(paragraph)),
        sectionLink('about', 'Open About section'),
      ],
    }),
  },
  {
    name: 'projects',
    usage: 'projects [--all]',
    description: 'Featured projects and links to case studies',
    run: projectsResult,
  },
  {
    name: 'skills',
    usage: 'skills',
    description: 'Technical skills grouped by category',
    run: () => ({
      blocks: [
        { kind: 'skills', groups: skillGroups },
        sectionLink('skills', 'Open Skills section'),
      ],
    }),
  },
  {
    name: 'experience',
    usage: 'experience',
    description: 'Internships and leadership experience',
    run: () => ({
      blocks: [
        { kind: 'experience', items: experienceItems },
        sectionLink('experience', 'Open Experience section'),
      ],
    }),
  },
  {
    name: 'education',
    usage: 'education',
    description: 'Academic background',
    run: () => ({
      blocks: [
        { kind: 'education', education },
        sectionLink('about', 'Open About section'),
      ],
    }),
  },
  {
    name: 'contact',
    usage: 'contact',
    description: 'GitHub, LinkedIn and email links',
    run: () => ({
      blocks: [
        { kind: 'contact', links: contactLinks },
        sectionLink('contact', 'Open Contact section'),
      ],
    }),
  },
  {
    name: 'resume',
    usage: 'resume',
    description: 'Open resume PDF',
    run: () => ({
      blocks: [
        text('Opening resume PDF in a new tab…', 'muted'),
        {
          kind: 'link',
          label: 'Open resume PDF',
          value: siteMeta.resumeHref,
          href: siteMeta.resumeHref,
          external: true,
        },
      ],
      action: { type: 'open', href: siteMeta.resumeHref },
    }),
  },
  {
    name: 'neofetch',
    usage: 'neofetch',
    description: 'Compact developer profile',
    run: () => {
      const github =
        contactLinks.find((link) => link.id === 'github')?.value ??
        'github.com/ronakdas';
      const focus = focusAreas.slice(0, 3).join(', ');

      return {
        blocks: [
          {
            kind: 'profile',
            rows: [
              { label: 'Name', value: siteMeta.name },
              {
                label: 'Education',
                value: `${education.degree} · ${education.institution}`,
              },
              {
                label: 'Current focus',
                value: `${focus} — Stock-X & VR Educational Lab`,
              },
              {
                label: 'Technical interests',
                value:
                  'Distributed systems, infrastructure as code, Linux internals',
              },
              { label: 'GitHub', value: github },
              { label: 'Portfolio status', value: 'online · ronakdas.dev' },
            ],
          },
        ],
      };
    },
  },
  {
    name: 'open',
    usage: 'open stock-x',
    description: 'Open a project case study',
    run: openResult,
  },
  {
    name: 'clear',
    usage: 'clear',
    description: 'Clear terminal output',
    run: () => ({ clear: true, blocks: [] }),
  },
  {
    name: 'coffee',
    usage: 'coffee',
    description: 'A small break',
    hidden: true,
    run: () => ({
      blocks: [
        text(
          '☕ Brewing coffee… fuel for late-night debugging sessions.',
          'accent',
        ),
      ],
    }),
  },
];

/** Autocomplete candidates for the current input. */
export function getCompletions(rawInput: string): string[] {
  const input = rawInput.trimStart().toLowerCase();
  if (!input) return [];

  if (!/\s/.test(input)) {
    return COMMANDS.filter(
      (command) => !command.hidden && command.name.startsWith(input),
    ).map((command) => command.name);
  }

  const tokens = input.split(/\s+/);
  const [name] = tokens;
  const partial = tokens[tokens.length - 1] ?? '';

  if (name === 'open') {
    return projects
      .map((project) => project.id)
      .filter((id) => id.startsWith(partial))
      .map((id) => `open ${id}`);
  }

  if (name === 'projects') {
    return ['--all']
      .filter((flag) => flag.startsWith(partial))
      .map((flag) => `projects ${flag}`);
  }

  return [];
}

/**
 * Returns the next input value for Tab completion, or null when there is
 * nothing to complete.
 */
export function completeInput(rawInput: string): string | null {
  const match = rawInput.match(/^(\s*)(.*)$/);
  if (!match) return null;

  const [, leading, value] = match;
  if (!value.trim()) return null;

  const completions = getCompletions(value);
  if (completions.length === 0) return null;
  if (completions.length === 1) return `${leading}${completions[0]}`;

  const prefix = completions.reduce((common, candidate) => {
    let index = 0;
    while (
      index < common.length &&
      index < candidate.length &&
      common[index] === candidate[index]
    ) {
      index += 1;
    }
    return common.slice(0, index);
  });

  if (prefix.length > value.length) return `${leading}${prefix}`;
  return `${leading}${completions[0]}`;
}

/**
 * Pure, predefined command runner.
 * Never evaluates input, never calls the network, and never touches the DOM.
 */
export function runCommand(rawInput: string): CommandResult {
  const trimmed = rawInput.trim();
  if (!trimmed) return { blocks: [] };

  const [name, ...args] = trimmed.toLowerCase().split(/\s+/);
  const command = COMMANDS.find((candidate) => candidate.name === name);

  if (!command) {
    const suggestion = closestCommand(name);
    return error(
      `command not found: ${name}. Type 'help' to see available commands.${
        suggestion ? ` Did you mean '${suggestion}'?` : ''
      }`,
    );
  }

  return command.run(args);
}
