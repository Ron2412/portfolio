import { experienceItems } from '../../data/portfolio';
import { MOTION_STAGGER } from '../../lib/motion';
import { Reveal } from '../ui/Reveal';
import { SectionIntro } from '../ui/SectionIntro';

export function Experience() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="scroll-mt-24 py-24 sm:py-28"
    >
      <SectionIntro
        index="04"
        label="Experience"
        title="Engineering in Practice"
        headingId="experience-heading"
        description="Software engineering experience and community leadership, applying backend and systems work beyond the classroom."
      />

      <ol className="mt-12 space-y-4">
        {experienceItems.map((item, index) => (
          <li key={item.id}>
            <Reveal delay={index * MOTION_STAGGER.section}>
              <article className="border-border bg-surface/70 hover:border-border-strong border p-5 transition-colors duration-200 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-text-primary text-base font-medium sm:text-lg">
                      {item.role}
                    </h3>
                    <p className="text-accent mt-1.5 text-sm">
                      {item.organization}
                      {item.location ? ` · ${item.location}` : ''}
                    </p>
                  </div>
                  <span className="text-text-muted text-xs">{item.period}</span>
                </div>

                <p className="text-text-secondary mt-4 text-[15px] leading-[1.75]">
                  {item.summary}
                </p>

                <ul className="mt-4 space-y-2.5">
                  {item.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="text-text-tertiary flex items-start gap-2.5 text-sm leading-[1.65]"
                    >
                      <span
                        aria-hidden="true"
                        className="bg-border-strong mt-[8px] h-1 w-2.5 flex-shrink-0"
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
