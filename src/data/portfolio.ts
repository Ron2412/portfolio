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
      'Real-time market and order engine focused on keeping order state consistent — and recovering cleanly when a node dies mid-failover.',
    status: 'in-progress',
    tags: ['Go', 'PostgreSQL', 'Redis', 'gRPC'],
    highlight: 'Active build · Real-time market & order engine',
    featured: true,
  },
  {
    id: 'distributed-kv-raft',
    title: 'Fault-Tolerant Key-Value Store',
    summary:
      'Exploring leader election, log replication, and state-machine safety across a multi-node cluster with simulated network partitions.',
    status: 'in-progress',
    tags: ['Go', 'Raft Consensus', 'gRPC', 'Docker'],
    highlight: 'Placeholder · Active systems build',
    featured: true,
  },
  {
    id: 'cloud-iac-baseline',
    title: 'Modular AWS Infrastructure Baseline',
    summary:
      'Composable Terraform modules for isolated VPC networking, container orchestration, IAM least-privilege roles, and automated CI/CD deployment pipelines.',
    status: 'in-progress',
    tags: ['Terraform', 'AWS', 'GitHub Actions', 'Linux'],
    highlight: 'Placeholder · Infrastructure & DevOps',
    featured: true,
  },
  {
    id: 'telemetry-ingestion-api',
    title: 'High-Throughput Telemetry Ingestion Service',
    summary:
      'Asynchronous backend API designed for structured event ingestion, worker-queue buffering, rate limiting, and health observability endpoints.',
    status: 'completed',
    tags: ['TypeScript', 'Node.js', 'PostgreSQL', 'Redis'],
    highlight: 'Placeholder · Backend architecture',
  },
  {
    id: 'container-runtime-lab',
    title: 'Linux Namespaces & Container Sandbox',
    summary:
      'Minimal educational runtime demonstrating process isolation using cgroups, PID/mount namespaces, and virtual Ethernet pairs.',
    status: 'completed',
    tags: ['C / Linux', 'Namespaces', 'cgroups', 'Networking'],
    highlight: 'Placeholder · Systems internals',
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
  {
    id: 'ieee-sps-pdeu',
    role: 'Research / Engineering Intern',
    organization: 'IEEE Signal Processing Society (SPS) @ PDEU',
    period: 'Internship',
    location: 'PDEU',
    summary:
      'Completed an internship focused on applied signal processing workflows, algorithmic experimentation, and structured technical problem-solving.',
    highlights: [
      'Implemented and evaluated computational pipelines on structured datasets',
      'Documented experimental findings and collaborated within an academic research setting',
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
