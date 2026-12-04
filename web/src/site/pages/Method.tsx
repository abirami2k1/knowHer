import { ChartIllustration } from '@/site/components/ChartIllustration';
import { Section, SectionHead } from '@/site/components/Section';
import { METHOD_PAGE, METHOD_TEASER } from '@/site/copy';

/** The charting method in full. The page a sceptical reader is looking for. */
export default function Method() {
  return (
    <>
      <Section>
        <SectionHead
          eyebrow={METHOD_PAGE.eyebrow}
          title={METHOD_PAGE.title}
          body={METHOD_PAGE.intro}
        />
        <div className="mt-12 rounded-card bg-surface p-5 shadow-[var(--shadow-card)] ring-1 ring-line">
          <ChartIllustration />
        </div>
        <p className="mt-3 text-sm text-muted">{METHOD_TEASER.caption}</p>
      </Section>

      <Section tint="surface">
        <ol className="space-y-12">
          {METHOD_PAGE.steps.map((step) => (
            <li key={step.number} className="grid gap-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-8">
              <span
                aria-hidden
                className="font-display text-3xl leading-none text-primary-soft sm:pt-1"
              >
                {step.number}
              </span>
              <div>
                <h2 className="font-display text-[1.375rem] leading-snug text-ink">{step.title}</h2>
                <p className="mt-2.5 max-w-2xl text-[1.0625rem] leading-relaxed text-ink-soft">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section tint="follicular" narrow>
        <h2 className="font-display text-[clamp(1.5rem,3.5vw,2rem)] leading-tight text-ink">
          {METHOD_PAGE.tunable.title}
        </h2>
        <p className="mt-4 text-[1.0625rem] leading-relaxed text-ink-soft">
          {METHOD_PAGE.tunable.body}
        </p>
      </Section>

      {/* The limits get the same weight as the capabilities. That is the brand. */}
      <Section tint="ink" narrow>
        <h2 className="font-display text-[clamp(1.5rem,3.5vw,2rem)] leading-tight text-paper">
          {METHOD_PAGE.limits.title}
        </h2>
        <ul className="mt-6 space-y-4">
          {METHOD_PAGE.limits.points.map((point) => (
            <li
              key={point}
              className="border-l-2 border-primary-soft pl-4 text-[1.0625rem] leading-relaxed text-paper/80"
            >
              {point}
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
