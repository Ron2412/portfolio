import type {
  ContactLink,
  EducationInfo,
  ExperienceItem,
  Project,
  SkillGroup,
} from '../types/portfolio';

export const projects: Project[] = [
  {
    id: 'stock-x',
    title: 'Stock-X',
    summary:
      'A stock analysis platform for Indian equities with a FastAPI backend, React/Vite frontend, and PostgreSQL for persistent market data.',
    status: 'completed',
    tags: ['FastAPI', 'React', 'PostgreSQL', 'NSE Data'],
    highlight: 'Full-stack · Indian equity analysis',
    highlights: [
      'Built a data ingestion and normalization pipeline using NSE market data, mapping varying source fields into a canonical schema for reliable storage and querying.',
      'Implemented REST APIs for stock listing, historical data retrieval, and latest market data using SQLAlchemy models and indexed database queries.',
      'Added historical data caching and idempotent ingestion to reduce repeated fetching and keep database records consistent.',
      'Added technical analysis features including Simple Moving Average overlays with configurable 20, 50, and 200-period windows.',
    ],
    featured: true,
  },
  {
    id: 'vr-educational-lab',
    title: 'VR Educational Lab',
    summary:
      'A Meta Quest 3 VR application that turns the fetch-decode-execute cycle into an interactive, multiplayer educational experience.',
    status: 'completed',
    tags: ['Unity 6', 'C#', 'Meta Quest 3', 'Photon Fusion', 'Meta XR SDK'],
    highlight: 'XR · Computer architecture education',
    highlights: [
      'Developed a VR application for Meta Quest 3 to visualize the fetch-decode-execute cycle as an interactive educational experience.',
      'Implemented real-time multiplayer with Photon Fusion, synchronizing data-flow animations across RAM, registers, and the CPU pipeline.',
      'Integrated Meta XR SDK for spatial navigation, letting users explore and interact with a 3D motherboard environment.',
    ],
    featured: true,
  },
];

export const focusAreas = [
  'Cloud & DevOps',
  'Backend Engineering',
  'Software Development',
  'Systems & Infrastructure',
] as const;

export const experienceItems: ExperienceItem[] = [
  {
    id: 'ieee-sps-pdeu',
    role: 'Software Engineer Intern',
    organization: 'IEEE Signal Processing Society (SPS)',
    period: '15 May 2026 – 30 June 2026',
    location: 'PDEU, Gandhinagar, Gujarat',
    summary:
      'Worked on the backend and operations side of a React Native application as part of the IEEE Signal Processing Society (SPS) team.',
    highlights: [
      'Contributed to backend development and API integration supporting communication between the mobile frontend and backend services.',
      'Worked on application operations, debugging, testing, and deployment-related tasks to improve reliability and maintainability.',
    ],
  },
  {
    id: 'aws-student-builder',
    role: 'Student Builder Groups Leader',
    organization: 'AWS Student Builder Groups',
    period: 'Present',
    summary:
      'Leading peer-driven cloud engineering sessions, hands-on architecture workshops, and practical AWS labs for student builders.',
    highlights: [
      'Organizing technical workshops covering compute, networking, and deployment fundamentals',
      'Mentoring peers on cloud-native architectures and infrastructure-as-code habits',
    ],
  },
  {
    id: 'ieee-cs-mbit',
    role: 'Vice Chair',
    organization: 'IEEE Computer Society @ MBIT',
    period: 'Leadership Term',
    location: 'MBIT',
    summary:
      'Co-leading technical programming, developer events, and student engineering initiatives within the campus IEEE Computer Society chapter.',
    highlights: [
      'Coordinating coding sessions, technical talks, and collaborative engineering events',
      'Helping bridge academic coursework with practical software and systems skills',
    ],
  },
];

export const skillGroups: SkillGroup[] = [
  {
    id: 'cloud',
    title: 'Cloud & Infrastructure',
    skills: ['AWS', 'Terraform', 'Docker', 'Linux'],
  },
  {
    id: 'devops',
    title: 'DevOps & Automation',
    skills: [
      'GitHub Actions',
      'CI/CD',
      'Shell scripting',
      'Infrastructure as Code',
    ],
  },
  {
    id: 'programming',
    title: 'Programming',
    skills: ['TypeScript', 'Go', 'Python', 'C / C++', 'SQL'],
  },
  {
    id: 'web',
    title: 'Web Development',
    skills: ['React', 'Vite', 'Tailwind CSS', 'Node.js', 'HTML / CSS'],
  },
  {
    id: 'databases',
    title: 'Databases & Tools',
    skills: ['PostgreSQL', 'Redis', 'Git', 'REST / gRPC'],
  },
];

export const education: EducationInfo = {
  degree: 'Computer Engineering',
  institution: 'MBIT',
  status: 'In progress',
  focus: ['Cloud Computing', 'DevOps', 'Software Engineering'],
  coursework: [
    'Operating Systems',
    'Computer Networks',
    'Data Structures & Algorithms',
    'Distributed Systems',
  ],
};

export const aboutContent = {
  heading: 'Systems-first engineering, built from fundamentals up.',
  paragraphs: [
    'I am Ronak Das, a Computer Engineering student drawn to the layer where software meets infrastructure. Rather than treating servers, networks, and cloud platforms as black boxes, I like to understand how packets route, how services fail, and how clean abstractions hold up under load.',
    'My work spans backend services, cloud automation, and foundational distributed systems. Outside coursework, I spend time leading student developer communities, experimenting with Linux and AWS architectures, and building tools that sharpen my mental model of production systems.',
  ],
  principles: [
    'Prefer clarity and observability over cleverness',
    'Automate repeatable infrastructure early',
    'Design for failure paths, not just happy paths',
  ],
};

export const contactLinks: ContactLink[] = [
  {
    id: 'github',
    label: 'GitHub',
    value: 'github.com/ronakdas',
    href: 'https://github.com/ronakdas',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    value: 'linkedin.com/in/ronakdas',
    href: 'https://linkedin.com/in/ronakdas',
  },
  {
    id: 'email',
    label: 'Email',
    value: 'dasronak402@gmail.com',
    href: 'mailto:dasronak402@gmail.com',
  },
];
