import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { projects } from '../../data/portfolio';

export default function CaseStudyPage() {
  const { slug } = useParams<{ slug: string }>();
  const project = projects.find((item) => item.id === slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  return (
    <article className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <Link
        to="/#work"
        className="text-text-secondary hover:text-accent inline-flex min-h-[44px] items-center gap-2 font-mono text-xs transition-colors duration-150"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Selected Work</span>
      </Link>

      {project ? (
        <>
          <header className="mt-6 max-w-3xl pb-10">
            <div className="text-text-primary inline-flex items-center gap-2 font-mono text-[11px]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  project.status === 'in-progress'
                    ? 'bg-accent'
                    : 'bg-text-muted'
                }`}
                aria-hidden="true"
              />
              <span>
                {project.status === 'in-progress' ? 'In progress' : 'Completed'}
              </span>
            </div>

            <h1 className="text-text-primary mt-4 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
              {project.title}
            </h1>

            {project.highlight && (
              <p className="text-accent mt-3 text-sm font-medium">
                {project.highlight}
              </p>
            )}

            <p className="text-text-secondary mt-4 text-[16px] leading-[1.75] sm:text-lg">
              {project.summary}
            </p>

            <ul
              aria-label={`${project.title} technologies`}
              className="mt-6 flex flex-wrap gap-2"
            >
              {project.tags.map((tag) => (
                <li
                  key={tag}
                  className="border-border-subtle bg-bg/50 text-text-tertiary border px-2.5 py-1 font-mono text-[11px]"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </header>

          <section
            aria-labelledby="project-highlights-heading"
            className="border-border-subtle max-w-3xl border-t pt-8"
          >
            <h2
              id="project-highlights-heading"
              className="text-text-muted text-xs font-medium"
            >
              What I built
            </h2>
            <ul className="mt-5 space-y-4">
              {project.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="text-text-secondary flex items-start gap-3 text-[15px] leading-[1.75]"
                >
                  <span
                    aria-hidden="true"
                    className="bg-accent mt-[10px] h-1.5 w-1.5 flex-shrink-0"
                  />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : (
        <header className="mt-6 pb-10">
          <h1 className="text-text-primary text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
            Case study: not found
          </h1>
          <p className="text-text-secondary mt-4 max-w-[60ch] text-[15px] leading-[1.75]">
            This project could not be found. Return to Selected Work to browse
            the available projects.
          </p>
        </header>
      )}
    </article>
  );
}
