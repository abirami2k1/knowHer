import { Section, SectionHead } from '@/site/components/Section';
import { PRIVACY_PAGE } from '@/site/copy';

export default function Privacy() {
  return (
    <>
      <Section narrow>
        <SectionHead
          eyebrow={PRIVACY_PAGE.eyebrow}
          title={PRIVACY_PAGE.title}
          body={PRIVACY_PAGE.intro}
        />
      </Section>

      <Section tint="surface" narrow>
        <dl className="space-y-9">
          {PRIVACY_PAGE.sections.map((section) => (
            <div key={section.heading}>
              <dt className="font-display text-xl text-ink">{section.heading}</dt>
              <dd className="mt-2 text-[1.0625rem] leading-relaxed text-ink-soft">
                {section.body}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-12 border-t border-line pt-6 text-[15px] leading-relaxed text-muted">
          {PRIVACY_PAGE.note}
        </p>
      </Section>
    </>
  );
}
