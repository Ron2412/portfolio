import { aboutContent } from '../../data/portfolio';
import { MOTION_STAGGER } from '../../lib/motion';
import { Reveal } from '../ui/Reveal';
import { SectionIntro } from '../ui/SectionIntro';

export function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-mt-24 py-24 sm:py-28"
    >
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionIntro
            index="02"
            label="About"
            title={aboutContent.heading}
            headingId="about-heading"
            description="A little context on how I think about systems, infrastructure and building reliable software."
          />
        </div>

        <div className="lg:col-span-7">
          <div className="space-y-5">
            {aboutContent.paragraphs.map((paragraph, index) => (
              <Reveal
                key={paragraph.slice(0, 24)}
                delay={index * MOTION_STAGGER.section}
              >
                <p
                  className={
                    index === 0
                      ? 'text-text-secondary text-[17px] leading-[1.8] sm:text-lg'
                      : 'text-text-secondary text-[15px] leading-[1.8]'
                  }
                >
                  {paragraph}
                </p>
              </Reveal>
            ))}
          </div>

          <Reveal
            delay={aboutContent.paragraphs.length * MOTION_STAGGER.section}
          >
            <ul className="border-border mt-9 space-y-3.5 border-l pl-5">
              {aboutContent.principles.map((principle) => (
                <li
                  key={principle}
                  className="text-text-primary flex items-start gap-3 text-sm leading-[1.65]"
                >
                  <span
                    aria-hidden="true"
                    className="bg-accent mt-[8px] h-1.5 w-1.5 flex-shrink-0"
                  />
                  <span>{principle}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
