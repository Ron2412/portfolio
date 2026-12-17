import { projects } from '../../data/portfolio';
import { MOTION_STAGGER } from '../../lib/motion';
import { Reveal } from '../ui/Reveal';
import { SectionIntro } from '../ui/SectionIntro';
import { ProjectCard } from './ProjectCard';

export function Work() {
  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="scroll-mt-24 py-24 sm:py-28"
    >
      <SectionIntro
        index="01"
        label="Work"
        title="Selected Work"
        headingId="work-heading"
        description="Backend services, distributed systems and infrastructure projects — each one focused on behavior under real constraints."
      />

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {projects.map((project, index) => (
          <Reveal
            key={project.id}
            delay={index * MOTION_STAGGER.tight}
            className="h-full"
          >
            <ProjectCard project={project} index={index} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
