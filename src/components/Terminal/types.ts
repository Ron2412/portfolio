import type {
  ContactLink,
  EducationInfo,
  ExperienceItem,
  Project,
  SkillGroup,
} from '../../types/portfolio';

export type TerminalTone = 'default' | 'muted' | 'accent' | 'error' | 'success';

export type TerminalAction =
  { type: 'navigate'; to: string } | { type: 'open'; href: string };

export interface TerminalTextBlock {
  kind: 'text';
  text: string;
  tone?: TerminalTone;
}

export interface TerminalSectionLinkBlock {
  kind: 'section-link';
  sectionId: string;
  label: string;
}

export interface TerminalLinkBlock {
  kind: 'link';
  label: string;
  value?: string;
  href: string;
  external?: boolean;
}

export interface TerminalHelpBlock {
  kind: 'help';
  items: Array<{
    command: string;
    usage: string;
    description: string;
  }>;
}

export interface TerminalProjectsBlock {
  kind: 'projects';
  projects: Project[];
}

export interface TerminalSkillsBlock {
  kind: 'skills';
  groups: SkillGroup[];
}

export interface TerminalExperienceBlock {
  kind: 'experience';
  items: ExperienceItem[];
}

export interface TerminalEducationBlock {
  kind: 'education';
  education: EducationInfo;
}

export interface TerminalContactBlock {
  kind: 'contact';
  links: ContactLink[];
}

export interface TerminalProfileBlock {
  kind: 'profile';
  rows: Array<{
    label: string;
    value: string;
  }>;
}

export type TerminalBlock =
  | TerminalTextBlock
  | TerminalSectionLinkBlock
  | TerminalLinkBlock
  | TerminalHelpBlock
  | TerminalProjectsBlock
  | TerminalSkillsBlock
  | TerminalExperienceBlock
  | TerminalEducationBlock
  | TerminalContactBlock
  | TerminalProfileBlock;

export interface CommandResult {
  blocks: TerminalBlock[];
  clear?: boolean;
  action?: TerminalAction;
}

export interface CommandDefinition {
  name: string;
  /** Display form shown in help, including useful arguments. */
  usage: string;
  description: string;
  /** Commands marked hidden still work, but are not listed in help. */
  hidden?: boolean;
  run: (args: string[]) => CommandResult;
}

export interface TerminalEntry {
  id: string;
  command: string;
  blocks: TerminalBlock[];
}
