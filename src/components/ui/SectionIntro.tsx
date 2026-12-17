import { Reveal } from './Reveal';

interface SectionIntroProps {
  index: string;
  label: string;
  title: string;
  headingId: string;
  description: string;
}

/**
 * Shared editorial section header: warm orange marker, calm off-white title
 * and readable secondary copy. Keeps every section visually related.
 */
export function SectionIntro({
  index,
  label,
  title,
  headingId,
  description,
}: SectionIntroProps) {
  return (
    <Reveal>
      <p className="text-accent flex items-center gap-3 text-xs font-medium">
        <span aria-hidden="true" className="bg-accent/60 h-px w-6" />
        <span>
          {index} / {label}
        </span>
      </p>
      <h2
        id={headingId}
        className="text-text-primary mt-5 max-w-[22ch] text-[1.75rem] leading-[1.2] font-semibold tracking-[-0.025em] sm:text-4xl"
      >
        {title}
      </h2>
      <p className="text-text-secondary mt-4 max-w-[54ch] text-[15px] leading-[1.75] sm:text-base">
        {description}
      </p>
    </Reveal>
  );
}
