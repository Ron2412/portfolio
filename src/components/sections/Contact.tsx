import { ArrowUpRight } from 'lucide-react';
import { contactLinks } from '../../data/portfolio';
import { MOTION_STAGGER } from '../../lib/motion';
import { Reveal } from '../ui/Reveal';
import { SectionIntro } from '../ui/SectionIntro';

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-24 py-24 sm:py-28"
    >
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionIntro
            index="05"
            label="Contact"
            title="Let's build something reliable."
            headingId="contact-heading"
            description="Open to conversations about cloud infrastructure, backend systems and developer communities."
          />
        </div>

        <div className="lg:col-span-7">
          <ul className="grid gap-3 sm:grid-cols-2">
            {contactLinks.map((link, index) => {
              const isExternal = link.href.startsWith('http');
              return (
                <li key={link.id} className="h-full">
                  <Reveal
                    delay={index * MOTION_STAGGER.section}
                    className="h-full"
                  >
                    <a
                      href={link.href}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      className="group border-border bg-surface/70 hover:border-accent/60 flex h-full flex-col justify-between gap-6 border p-5 transition-colors duration-200"
                    >
                      <span className="flex items-center justify-between gap-3">
                        <span className="text-accent text-sm font-medium">
                          {link.label}
                        </span>
                        <ArrowUpRight
                          className="text-text-tertiary group-hover:text-accent h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </span>
                      <span className="text-text-primary text-sm break-words">
                        {link.value}
                      </span>
                    </a>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
