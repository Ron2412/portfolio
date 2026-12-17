import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Project } from '../../types/portfolio';
import { Tilt } from '../ui/Tilt';

const DIAGRAMS: { x: number; y: number; major?: boolean }[][] = [
  [
    { x: 86, y: 148, major: true },
    { x: 188, y: 86 },
    { x: 286, y: 146, major: true },
    { x: 392, y: 96 },
    { x: 388, y: 196 },
  ],
  [
    { x: 96, y: 92, major: true },
    { x: 194, y: 166 },
    { x: 302, y: 92, major: true },
    { x: 372, y: 172 },
    { x: 240, y: 206 },
  ],
  [
    { x: 104, y: 196, major: true },
    { x: 172, y: 106 },
    { x: 266, y: 164 },
    { x: 348, y: 84, major: true },
    { x: 398, y: 154 },
  ],
  [
    { x: 92, y: 114, major: true },
    { x: 184, y: 186 },
    { x: 262, y: 102, major: true },
    { x: 338, y: 188 },
    { x: 400, y: 112 },
  ],
];

function ProjectVisual({
  projectId,
  index,
}: {
  projectId: string;
  index: number;
}) {
  const nodes = DIAGRAMS[index % DIAGRAMS.length] ?? DIAGRAMS[0]!;
  const linePoints =
    nodes.map((node) => `${node.x},${node.y}`).join(' ') +
    ` ${nodes[0]!.x},${nodes[0]!.y}`;
  const gridId = `project-grid-${projectId}`;
  const glowId = `project-glow-${projectId}`;

  return (
    <svg
      viewBox="0 0 480 270"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.04]"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern
          id={gridId}
          width="32"
          height="32"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 32 0 L 0 0 0 32"
            fill="none"
            stroke="var(--color-border-strong)"
            strokeOpacity="0.35"
            strokeWidth="1"
          />
        </pattern>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff7a1a" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#ff7a1a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="480" height="270" fill={`url(#${gridId})`} />
      <circle cx="240" cy="138" r="170" fill={`url(#${glowId})`} />

      <polyline
        points={linePoints}
        fill="none"
        stroke="var(--color-accent)"
        strokeOpacity="0.42"
        strokeWidth="1.25"
      />

      {nodes.map((node, nodeIndex) => (
        <g key={`${projectId}-node-${nodeIndex}`}>
          {node.major && (
            <circle
              cx={node.x}
              cy={node.y}
              r="10"
              fill="none"
              stroke="var(--color-accent)"
              strokeOpacity="0.35"
              strokeWidth="1"
            />
          )}
          <rect
            x={node.x - 3}
            y={node.y - 3}
            width="6"
            height="6"
            fill={
              node.major
                ? 'var(--color-accent)'
                : 'var(--color-accent-secondary)'
            }
            fillOpacity={node.major ? 0.95 : 0.55}
          />
        </g>
      ))}

      <g
        fill="var(--color-text-muted)"
        fontFamily="var(--font-mono)"
        fontSize="9"
        letterSpacing="1.4"
        opacity="0.75"
      >
        <text x="28" y="34">
          {String(index + 1).padStart(2, '0')} / SYSTEM MAP
        </text>
      </g>
    </svg>
  );
}

interface ProjectCardProps {
  project: Project;
  index: number;
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  const isInProgress = project.status === 'in-progress';

  return (
    <Tilt className="h-full" maxTilt={5} hoverScale={1.006}>
      <Link
        to={`/work/${project.id}`}
        data-cursor="view"
        className="project-card group border-border bg-surface/75 hover:border-accent/60 focus-visible:border-accent flex h-full flex-col overflow-hidden border transition-[border-color,box-shadow,background-color] duration-200 hover:shadow-[0_18px_45px_-30px_rgba(255,122,26,0.3)]"
      >
        <div className="border-border-subtle bg-bg-recessed relative aspect-[16/9] overflow-hidden border-b">
          <ProjectVisual projectId={project.id} index={index} />
          <div
            aria-hidden="true"
            className="from-bg-recessed pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t to-transparent"
          />
        </div>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-text-muted text-[11px] font-medium">
              {project.highlight ?? 'Project'}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium">
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  isInProgress ? 'bg-accent' : 'bg-text-muted'
                }`}
              />
              <span
                className={isInProgress ? 'text-accent' : 'text-text-secondary'}
              >
                {isInProgress ? 'In progress' : 'Completed'}
              </span>
            </span>
          </div>

          <h3 className="text-text-primary group-hover:text-accent mt-4 text-[1.35rem] leading-snug font-semibold tracking-[-0.015em] transition-colors duration-200">
            {project.title}
          </h3>

          <p className="text-text-secondary mt-2.5 text-[14.5px] leading-[1.7]">
            {project.summary}
          </p>

          <ul
            aria-label={`${project.title} technologies`}
            className="mt-4 flex flex-wrap gap-1.5"
          >
            {project.tags.map((tag) => (
              <li
                key={tag}
                className="border-border-subtle bg-bg/50 text-text-tertiary border px-2 py-0.5 font-mono text-[10.5px]"
              >
                {tag}
              </li>
            ))}
          </ul>

          <span className="text-accent mt-auto inline-flex items-center gap-1.5 pt-5 text-[13px] font-medium">
            View case study
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </Link>
    </Tilt>
  );
}
