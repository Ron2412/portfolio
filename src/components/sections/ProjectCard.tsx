import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Project } from '../../types/portfolio';
import { Tilt } from '../ui/Tilt';

function StockChart() {
  const linePoints = [
    [40, 192],
    [88, 176],
    [132, 184],
    [178, 150],
    [222, 160],
    [268, 128],
    [314, 140],
    [358, 104],
    [404, 116],
    [440, 82],
  ] as const;
  const linePath = linePoints
    .map(([x, y], index) => `${index === 0 ? 'M' : 'L'} ${x} ${y}`)
    .join(' ');
  const areaPath = `${linePath} L 440 224 L 40 224 Z`;
  const smaPath =
    'M 40 170 L 88 162 L 132 158 L 178 138 L 222 136 L 268 120 L 314 118 L 358 100 L 404 102 L 440 82';

  return (
    <>
      <path d={areaPath} fill="url(#project-area)" />
      <path
        d={smaPath}
        fill="none"
        stroke="var(--color-accent-secondary)"
        strokeOpacity="0.55"
        strokeWidth="1.25"
        strokeDasharray="4 4"
      />
      <path
        d={linePath}
        fill="none"
        stroke="var(--color-accent)"
        strokeOpacity="0.8"
        strokeWidth="1.5"
      />
      {linePoints.map(([x, y], index) => (
        <rect
          key={`${x}-${y}`}
          x={x - (index === linePoints.length - 1 ? 3.5 : 2.5)}
          y={y - (index === linePoints.length - 1 ? 3.5 : 2.5)}
          width={index === linePoints.length - 1 ? 7 : 5}
          height={index === linePoints.length - 1 ? 7 : 5}
          fill={
            index === linePoints.length - 1
              ? 'var(--color-accent)'
              : 'var(--color-accent-secondary)'
          }
          fillOpacity={index === linePoints.length - 1 ? 1 : 0.6}
        />
      ))}
      <g
        fill="var(--color-text-muted)"
        fontFamily="var(--font-mono)"
        fontSize="7.5"
        letterSpacing="0.8"
        opacity="0.75"
      >
        <text x="40" y="238">
          20 / 50 / 200 SMA
        </text>
        <text x="440" y="238" textAnchor="end">
          NSE · DAILY
        </text>
      </g>
    </>
  );
}

function VrPipeline() {
  const pipelineBoxes = [
    { x: 36, label: 'RAM', sub: 'MEMORY' },
    { x: 184, label: 'REGISTERS', sub: 'STATE' },
  ];

  return (
    <>
      {pipelineBoxes.map((box) => (
        <g key={box.label}>
          <rect
            x={box.x}
            y={102}
            width="104"
            height="72"
            fill="var(--color-surface)"
            stroke="var(--color-border-strong)"
          />
          <rect
            x={box.x}
            y={102}
            width="104"
            height="2"
            fill="var(--color-accent)"
            fillOpacity="0.65"
          />
          <text
            x={box.x + 52}
            y={132}
            textAnchor="middle"
            fill="var(--color-text-primary)"
            fontFamily="var(--font-mono)"
            fontSize="9"
            letterSpacing="1"
          >
            {box.label}
          </text>
          <text
            x={box.x + 52}
            y={148}
            textAnchor="middle"
            fill="var(--color-text-muted)"
            fontFamily="var(--font-mono)"
            fontSize="7"
            letterSpacing="1.2"
          >
            {box.sub}
          </text>
        </g>
      ))}

      <g>
        <rect
          x="332"
          y="82"
          width="112"
          height="112"
          fill="var(--color-surface)"
          stroke="var(--color-accent)"
          strokeOpacity="0.5"
        />
        <rect
          x="332"
          y="82"
          width="112"
          height="2"
          fill="var(--color-accent)"
          fillOpacity="0.85"
        />
        <text
          x="388"
          y="102"
          textAnchor="middle"
          fill="var(--color-text-primary)"
          fontFamily="var(--font-mono)"
          fontSize="9"
          letterSpacing="1"
        >
          CPU
        </text>
        {['FETCH', 'DECODE', 'EXECUTE'].map((stage, index) => (
          <g key={stage}>
            <rect
              x="346"
              y={114 + index * 22}
              width="84"
              height="16"
              fill="var(--color-bg-recessed)"
              stroke="var(--color-border-subtle)"
            />
            <rect
              x="352"
              y={120 + index * 22}
              width="4"
              height="4"
              fill={
                index === 2
                  ? 'var(--color-accent)'
                  : 'var(--color-accent-secondary)'
              }
            />
            <text
              x="362"
              y={125 + index * 22}
              fill={
                index === 2
                  ? 'var(--color-text-primary)'
                  : 'var(--color-text-secondary)'
              }
              fontFamily="var(--font-mono)"
              fontSize="7"
              letterSpacing="0.8"
            >
              {stage}
            </text>
          </g>
        ))}
      </g>

      <line
        x1="140"
        y1="138"
        x2="184"
        y2="138"
        stroke="var(--color-accent)"
        strokeOpacity="0.5"
        strokeDasharray="3 3"
      />
      <line
        x1="288"
        y1="138"
        x2="332"
        y2="138"
        stroke="var(--color-accent)"
        strokeOpacity="0.5"
        strokeDasharray="3 3"
      />
      <rect x="160" y="134" width="4" height="8" fill="var(--color-accent)" />
      <rect x="308" y="134" width="4" height="8" fill="var(--color-accent)" />

      <path
        d="M 60 220 H 164 L 184 204 H 292 L 312 220 H 420"
        fill="none"
        stroke="var(--color-border-strong)"
        strokeOpacity="0.7"
      />
      {[60, 164, 184, 292, 312, 420].map((x, index) => (
        <rect
          key={x}
          x={x - 2}
          y={(index === 2 || index === 3 ? 202 : 218) - 2}
          width="4"
          height="4"
          fill="var(--color-accent-secondary)"
          fillOpacity="0.55"
        />
      ))}
    </>
  );
}

function ProjectVisual({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const gridId = `project-grid-${project.id}`;
  const glowId = `project-glow-${project.id}`;
  const areaId = `project-area-${project.id}`;
  const isVr = project.id === 'vr-educational-lab';
  const label = isVr
    ? `${String(index + 1).padStart(2, '0')} / FETCH · DECODE · EXECUTE`
    : `${String(index + 1).padStart(2, '0')} / NSE MARKET DATA`;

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
        <linearGradient id={areaId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff7a1a" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#ff7a1a" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="480" height="270" fill={`url(#${gridId})`} />
      <circle cx="240" cy="138" r="170" fill={`url(#${glowId})`} />

      {isVr ? <VrPipeline /> : <StockChart />}

      <text
        x="28"
        y="34"
        fill="var(--color-text-muted)"
        fontFamily="var(--font-mono)"
        fontSize="8.5"
        letterSpacing="1.2"
        opacity="0.75"
      >
        {label}
      </text>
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
          <ProjectVisual project={project} index={index} />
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

          <ul className="mt-4 space-y-2.5">
            {project.highlights.map((highlight) => (
              <li
                key={highlight}
                className="text-text-tertiary flex items-start gap-2.5 text-[13px] leading-[1.65]"
              >
                <span
                  aria-hidden="true"
                  className="bg-accent/75 mt-[7px] h-1 w-1 flex-shrink-0 rounded-full"
                />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>

          <ul
            aria-label={`${project.title} technologies`}
            className="mt-5 flex flex-wrap gap-1.5"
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
