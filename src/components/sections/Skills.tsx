import {
  Cloud,
  Code2,
  Database,
  GraduationCap,
  Monitor,
  Workflow,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { education, skillGroups } from '../../data/portfolio';
import { MOTION_STAGGER } from '../../lib/motion';
import { Reveal } from '../ui/Reveal';
import { SectionIntro } from '../ui/SectionIntro';

const GROUP_ICONS: Record<string, LucideIcon> = {
  cloud: Cloud,
  devops: Workflow,
  programming: Code2,
  web: Monitor,
  databases: Database,
};

const CARD_CLASS =
  'group border-border bg-surface/60 hover:border-accent/35 hover:bg-surface/85 relative flex h-full flex-col overflow-hidden border p-5 transition-colors duration-200 sm:p-6';

function CardHeader({
  icon: Icon,
  index,
}: {
  icon: LucideIcon;
  index: number;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="border-accent/20 bg-accent/[0.06] text-accent inline-flex h-9 w-9 items-center justify-center border">
        <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <span className="text-text-muted font-mono text-[10px]">
        {String(index).padStart(2, '0')}
      </span>
    </div>
  );
}

export function Skills() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="scroll-mt-24 py-24 sm:py-28"
    >
      <SectionIntro
        index="03"
        label="Skills"
        title="Technical Toolkit"
        headingId="skills-heading"
        description="The tools and fundamentals I reach for when designing, shipping and operating software."
      />

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map((group, index) => {
          const Icon = GROUP_ICONS[group.id] ?? Code2;

          return (
            <Reveal
              key={group.id}
              delay={index * MOTION_STAGGER.tight}
              className="h-full"
            >
              <article className={CARD_CLASS}>
                <CardHeader icon={Icon} index={index + 1} />
                <h3 className="text-text-primary mt-5 text-base font-medium">
                  {group.title}
                </h3>
                <ul className="border-border-subtle mt-4 border-t">
                  {group.skills.map((skill) => (
                    <li
                      key={skill}
                      className="border-border-subtle/70 text-text-secondary flex items-center gap-2.5 border-b py-2.5 text-sm last:border-b-0"
                    >
                      <span
                        aria-hidden="true"
                        className="bg-accent/70 h-1 w-1 flex-shrink-0 rounded-full"
                      />
                      <span>{skill}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          );
        })}

        <Reveal
          delay={skillGroups.length * MOTION_STAGGER.tight}
          className="h-full"
        >
          <article className={CARD_CLASS}>
            <CardHeader icon={GraduationCap} index={skillGroups.length + 1} />
            <h3 className="text-text-primary mt-5 text-base font-medium">
              Education
            </h3>
            <div className="border-border-subtle mt-4 border-t pt-4">
              <p className="text-text-primary text-sm font-medium">
                {education.degree}
              </p>
              <p className="text-text-tertiary mt-1 text-sm">
                {education.institution} · {education.status}
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {education.focus.map((area) => (
                  <li
                    key={area}
                    className="border-border-subtle bg-bg/50 text-text-tertiary border px-2.5 py-1 text-xs"
                  >
                    {area}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
