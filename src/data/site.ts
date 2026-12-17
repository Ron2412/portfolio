export interface NavItem {
  label: string;
  href: string;
  sectionId: string;
}

export const siteMeta = {
  wordmark: 'ronakdas.',
  name: 'Ronak Das',
  resumeLabel: 'Resume',
  resumeActionLabel: 'Download resume',
  resumeHref: '/resume.pdf',
  stackNote: 'Built with React, TypeScript & Tailwind CSS',
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: 'Work', href: '/#work', sectionId: 'work' },
  { label: 'About', href: '/#about', sectionId: 'about' },
  { label: 'Contact', href: '/#contact', sectionId: 'contact' },
];

export const SECTION_IDS = NAV_ITEMS.map((item) => item.sectionId);
