import { Section, SectionHead } from '@/site/components/Section';
import { ABOUT_PAGE } from '@/site/copy';

export default function About() {
  const { founder, practitioner, values } = ABOUT_PAGE;

  return (
    <>
      <Section narrow>
        <SectionHead eyebrow={ABOUT_PAGE.eyebrow} title={ABOUT_PAGE.title} />
      </Section>

      <Section tint="surface" narrow>
        <Prose heading={founder.heading} paragraphs={founder.body} />
      </Section>

      <Section tint="follicular" narrow>
        <Prose heading={practitioner.heading} paragraphs={practitioner.body} />
      </Section>

      <Section narrow>
        <h2 className="font-display text-[1.625rem] leading-snug text-ink">{values.heading}</h2>
        <ul className="mt-6 space-y-4">
          {values.points.map((point) => (
            <li
              key={point}
              className="border-l-2 border-line pl-4 text-[1.0625rem] leading-relaxed text-ink-soft"
            >
              {point}
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}

function Prose({ heading, paragraphs }: { heading: string; paragraphs: readonly string[] }) {
  return (
    <>
      <h2 className="font-display text-[1.625rem] leading-snug text-ink">{heading}</h2>
      <div className="mt-5 space-y-4">
        {paragraphs.map((paragraph) => (
          <p key={paragraph} className="text-[1.0625rem] leading-relaxed text-ink-soft">
            {paragraph}
          </p>
        ))}
      </div>
    </>
  );
}
