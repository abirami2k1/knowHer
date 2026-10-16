import { ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PHASE_STYLE } from '@/lib/phase';
import { ChartIllustration } from '@/site/components/ChartIllustration';
import { LearnPreview } from '@/site/components/LearnPreview';
import { Section, SectionHead } from '@/site/components/Section';
import {
  CLOSING,
  HERO,
  IRREGULAR,
  LEARN_TEASER,
  METHOD_TEASER,
  PILLARS,
  PRIVACY_TEASER,
  PROBLEM,
  PROMISES,
  SIVI,
} from '@/site/copy';

/**
 * The front door.
 *
 * It is ordered the way the product earns trust: name the problem she already
 * has, show what it does, show the chart doing it, and only then make the
 * promises — because "what this will never claim" lands as integrity after the
 * demonstration and as hedging before it.
 *
 * The section tints walk the cycle as she scrolls: bleeding, building, peak,
 * winding down. Same tokens, same meanings as the app.
 */
export default function Landing() {
  return (
    <>
      <Hero />

      <Section tint="surface">
        <SectionHead eyebrow={PROBLEM.eyebrow} title={PROBLEM.title} body={PROBLEM.body} />
        <ul className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2">
          {PROBLEM.points.map((point) => (
            <li key={point.title}>
              <h3 className="font-display text-xl text-ink">{point.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{point.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section>
        <SectionHead eyebrow={PILLARS.eyebrow} title={PILLARS.title} />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2">
          {PILLARS.items.map((item) => {
            const phase = PHASE_STYLE[item.phase];
            return (
              <li key={item.title} className={`rounded-card p-6 ring-1 ring-line/70 ${phase.tint}`}>
                <span aria-hidden className={`text-2xl ${phase.ink}`}>
                  {phase.mark}
                </span>
                <h3 className="mt-3 font-display text-xl text-ink">{item.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{item.body}</p>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section tint="sunken">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div>
            <SectionHead
              eyebrow={METHOD_TEASER.eyebrow}
              title={METHOD_TEASER.title}
              body={METHOD_TEASER.body}
            />
            <TextLink to={METHOD_TEASER.link.to} label={METHOD_TEASER.link.label} />
          </div>
          <div>
            <div className="rounded-card bg-surface p-5 shadow-[var(--shadow-card)] ring-1 ring-line">
              <ChartIllustration />
            </div>
            <p className="mt-3 text-sm text-muted">{METHOD_TEASER.caption}</p>
          </div>
        </div>
      </Section>

      {/*
        The promises get the one dark section on the site. Nothing else is
        allowed to be louder than this, because it is the actual product.
      */}
      <Section tint="ink">
        <SectionHead
          eyebrow={PROMISES.eyebrow}
          title={PROMISES.title}
          body={PROMISES.body}
          onDark
        />
        <ul className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2">
          {PROMISES.items.map((promise) => (
            <li key={promise.title}>
              <h3 className="flex items-start gap-2.5 font-display text-lg text-paper">
                <Check aria-hidden className="mt-1 size-4 shrink-0 text-primary-soft" />
                {promise.title}
              </h3>
              <p className="mt-2 pl-[26px] text-[15px] leading-relaxed text-paper/70">
                {promise.body}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tint="menstrual" narrow>
        <SectionHead eyebrow={IRREGULAR.eyebrow} title={IRREGULAR.title} body={IRREGULAR.body} />
      </Section>

      <Section>
        <div className="grid gap-10 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start">
          <span
            aria-hidden
            className="flex size-20 items-center justify-center rounded-pill bg-follicular-tint font-display text-3xl text-follicular"
          >
            S
          </span>
          <div>
            <p className="eyebrow text-primary">{SIVI.eyebrow}</p>
            <h2 className="mt-3 font-display text-[clamp(1.5rem,3vw,2rem)] text-ink">
              {SIVI.title}
            </h2>
            <p className="mt-1 text-sm text-muted">{SIVI.role}</p>
            <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-ink-soft">
              {SIVI.body}
            </p>
          </div>
        </div>
      </Section>

      <Section tint="surface">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow={PRIVACY_TEASER.eyebrow} title={PRIVACY_TEASER.title} />
            <TextLink to={PRIVACY_TEASER.link.to} label={PRIVACY_TEASER.link.label} />
          </div>
          <ul className="space-y-3.5">
            {PRIVACY_TEASER.points.map((point) => (
              <li key={point} className="flex gap-3 text-[15px] leading-relaxed text-ink-soft">
                <Check aria-hidden className="mt-1 size-4 shrink-0 text-calm" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tint="luteal">
        <SectionHead
          eyebrow={LEARN_TEASER.eyebrow}
          title={LEARN_TEASER.title}
          body={LEARN_TEASER.body}
        />
        <LearnPreview className="mt-10" />
        <TextLink to={LEARN_TEASER.link.to} label={LEARN_TEASER.link.label} />
      </Section>

      <Section narrow className="text-center">
        <h2 className="font-display text-[clamp(2rem,5vw,3rem)] leading-[1.05] tracking-[-0.02em] text-ink">
          {CLOSING.title}
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-[1.0625rem] leading-relaxed text-ink-soft">
          {CLOSING.body}
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={CLOSING.primary.to}
            className="flex min-h-12 items-center rounded-pill bg-primary px-7 font-medium text-paper transition-colors hover:bg-primary/90"
          >
            {CLOSING.primary.label}
          </Link>
          <Link
            to={CLOSING.secondary.to}
            className="flex min-h-12 items-center rounded-pill px-5 font-medium text-ink-soft transition-colors hover:bg-surface-sunken hover:text-ink"
          >
            {CLOSING.secondary.label}
          </Link>
        </div>
      </Section>
    </>
  );
}

function Hero() {
  return (
    <section className="grain relative overflow-hidden">
      <div aria-hidden className="grain-after" />
      <div className="mx-auto max-w-5xl px-6 pt-16 pb-20 sm:px-8 sm:pt-24 sm:pb-28">
        <p className="eyebrow text-primary">{HERO.eyebrow}</p>
        <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.25rem,6.5vw,4rem)] leading-[1.03] tracking-[-0.025em] text-ink">
          {HERO.title}
        </h1>
        <p className="mt-6 max-w-xl text-[1.125rem] leading-relaxed text-ink-soft">{HERO.body}</p>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link
            to={HERO.primary.to}
            className="flex min-h-12 items-center rounded-pill bg-primary px-7 font-medium text-paper transition-colors hover:bg-primary/90"
          >
            {HERO.primary.label}
          </Link>
          <Link
            to={HERO.secondary.to}
            className="flex min-h-12 items-center gap-1.5 rounded-pill px-5 font-medium text-ink-soft transition-colors hover:bg-surface-sunken hover:text-ink"
          >
            {HERO.secondary.label}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>

        <p className="mt-6 text-sm text-muted">{HERO.footnote}</p>
      </div>
    </section>
  );
}

function TextLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="mt-7 inline-flex min-h-11 items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline"
    >
      {label}
      <ArrowRight aria-hidden className="size-4" />
    </Link>
  );
}
