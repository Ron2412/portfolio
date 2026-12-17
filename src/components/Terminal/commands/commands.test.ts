import { describe, expect, it } from 'vitest';
import type { CommandResult } from '../types';
import { completeInput, getCompletions, runCommand } from './index';

function blocksOf(result: CommandResult, kind: string) {
  return result.blocks.filter((block) => block.kind === kind);
}

function textOf(result: CommandResult): string {
  return result.blocks
    .filter((block) => block.kind === 'text')
    .map((block) => block.text)
    .join('\n');
}

describe('terminal command registry', () => {
  it('returns no output for empty or whitespace input', () => {
    expect(runCommand('')).toEqual({ blocks: [] });
    expect(runCommand('   \t ')).toEqual({ blocks: [] });
  });

  it('starts with a short whoami introduction', () => {
    const result = runCommand('whoami');
    expect(textOf(result)).toContain("Hey, I'm Ronak Das.");
    expect(textOf(result)).toContain(
      'Computer Engineering student exploring Cloud Computing, DevOps and Software Engineering.',
    );
    expect(textOf(result)).toContain("Type 'help' to explore");
  });

  it('lists every documented command in help except hidden eggs', () => {
    const result = runCommand('help');
    const help = blocksOf(result, 'help')[0];
    expect(help?.kind).toBe('help');
    if (help?.kind !== 'help') return;

    const usages = help.items.map((item) => item.usage);
    expect(usages).toEqual(
      expect.arrayContaining([
        'help',
        'whoami',
        'about',
        'projects [--all]',
        'skills',
        'experience',
        'education',
        'contact',
        'resume',
        'neofetch',
        'open stock-x',
        'clear',
      ]),
    );
    expect(usages).not.toContain('coffee');
  });

  it('renders personal background for about', () => {
    const result = runCommand('about');
    expect(textOf(result)).toContain('Computer Engineering student');
    expect(blocksOf(result, 'section-link')[0]).toMatchObject({
      sectionId: 'about',
    });
  });

  it('lists featured projects and supports --all', () => {
    const featured = runCommand('projects');
    const featuredBlock = blocksOf(featured, 'projects')[0];
    expect(featuredBlock?.kind).toBe('projects');
    if (featuredBlock?.kind !== 'projects') return;

    expect(
      featuredBlock.projects.some((project) => project.title === 'Stock-X'),
    ).toBe(true);
    expect(featuredBlock.projects.every((project) => project.featured)).toBe(
      true,
    );
    expect(textOf(featured)).toContain('projects --all');

    const all = runCommand('projects --all');
    const allBlock = blocksOf(all, 'projects')[0];
    expect(allBlock?.kind).toBe('projects');
    if (allBlock?.kind !== 'projects') return;
    expect(allBlock.projects.length).toBeGreaterThan(
      featuredBlock.projects.length,
    );
  });

  it('rejects unknown project flags', () => {
    const result = runCommand('projects --bogus');
    expect(textOf(result)).toContain("unknown option '--bogus'");
  });

  it('groups skills into the required categories', () => {
    const result = runCommand('skills');
    const skills = blocksOf(result, 'skills')[0];
    expect(skills?.kind).toBe('skills');
    if (skills?.kind !== 'skills') return;

    expect(skills.groups.map((group) => group.title)).toEqual([
      'Cloud & Infrastructure',
      'DevOps & Automation',
      'Programming',
      'Web Development',
      'Databases & Tools',
    ]);
    expect(
      skills.groups.some((group) => group.skills.includes('TypeScript')),
    ).toBe(true);
  });

  it('lists experience, education, contact and profile data', () => {
    const experience = runCommand('experience');
    expect(blocksOf(experience, 'experience')[0]).toMatchObject({
      kind: 'experience',
    });
    if (blocksOf(experience, 'experience')[0]?.kind === 'experience') {
      const block = blocksOf(experience, 'experience')[0];
      if (block.kind === 'experience') {
        expect(block.items.length).toBe(3);
        expect(
          block.items.some((item) => item.organization.includes('AWS')),
        ).toBe(true);
      }
    }

    const education = runCommand('education');
    expect(blocksOf(education, 'education')[0]).toMatchObject({
      kind: 'education',
    });

    const contact = runCommand('contact');
    const contactBlock = blocksOf(contact, 'contact')[0];
    expect(contactBlock?.kind).toBe('contact');
    if (contactBlock?.kind === 'contact') {
      expect(contactBlock.links.map((link) => link.label)).toEqual([
        'GitHub',
        'LinkedIn',
        'Email',
      ]);
    }

    const neofetch = runCommand('neofetch');
    const profile = blocksOf(neofetch, 'profile')[0];
    expect(profile?.kind).toBe('profile');
    if (profile?.kind === 'profile') {
      expect(profile.rows.map((row) => row.label)).toEqual([
        'Name',
        'Education',
        'Current focus',
        'Technical interests',
        'GitHub',
        'Portfolio status',
      ]);
      expect(
        profile.rows.some((row) => /CPU|RAM|GPU|Kernel/i.test(row.label)),
      ).toBe(false);
    }
  });

  it('maps open stock-x to the Stock-X route', () => {
    const result = runCommand('OPEN STOCK-X');
    expect(result.action).toEqual({ type: 'navigate', to: '/work/stock-x' });
    expect(textOf(result)).toContain('Stock-X');
  });

  it('returns helpful errors for unknown open targets and commands', () => {
    expect(textOf(runCommand('open nope'))).toContain("unknown project 'nope'");
    const unknown = runCommand('projcts');
    expect(textOf(unknown)).toContain('command not found: projcts');
    expect(textOf(unknown)).toContain("Type 'help'");
    expect(textOf(unknown)).toContain("Did you mean 'projects'?");
    expect(textOf(runCommand('rm -rf /'))).toContain('command not found: rm');
  });

  it('opens the resume PDF and clears output', () => {
    const resume = runCommand('resume');
    expect(resume.action).toEqual({ type: 'open', href: '/resume.pdf' });
    expect(blocksOf(resume, 'link')[0]).toMatchObject({
      href: '/resume.pdf',
    });

    expect(runCommand('clear')).toEqual({ clear: true, blocks: [] });
  });

  it('keeps the coffee easter egg subtle but usable', () => {
    const result = runCommand('coffee');
    expect(textOf(result)).toContain('☕');
  });
});

describe('terminal completion helpers', () => {
  it('suggests command names by prefix', () => {
    expect(getCompletions('pro')).toEqual(['projects']);
    expect(getCompletions('c')).toEqual(['contact', 'clear']);
    expect(getCompletions('')).toEqual([]);
    expect(getCompletions('zzz')).toEqual([]);
  });

  it('completes unique commands and arguments', () => {
    expect(completeInput('pro')).toBe('projects');
    expect(completeInput('  sk')).toBe('  skills');
    expect(completeInput('open s')).toBe('open stock-x');
    expect(completeInput('projects --')).toBe('projects --all');
    expect(completeInput('about')).toBe('about');
    expect(completeInput('unknown')).toBeNull();
    expect(completeInput('')).toBeNull();
  });
});
