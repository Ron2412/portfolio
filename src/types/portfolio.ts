export type ProjectStatus = 'completed' | 'in-progress';

export interface Project {
  id: string;
  title: string;
  summary: string;
  status: ProjectStatus;
  tags: string[];
  highlight?: string;
  highlights: string[];
  featured?: boolean;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  location?: string;
  summary: string;
  highlights: string[];
}

export interface ContactLink {
  id: string;
  label: string;
  value: string;
  href: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  skills: string[];
}

export interface EducationInfo {
  degree: string;
  institution: string;
  status: string;
  focus: string[];
  coursework: string[];
}
