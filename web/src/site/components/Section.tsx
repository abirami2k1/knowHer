import type { ReactNode } from 'react';

/**
 * The site's one layout unit. Everything public is a stack of these, which is
 * what keeps a long page feeling like one piece rather than a pile of blocks.
 *
 * `tint` lets a section take a cycle phase's surface. That is deliberate: the
 * landing page walks the cycle as you scroll — bleeding, building, peak,
 * winding down — using the same tokens the app uses for the same meanings.
 */
export type SectionTint =
  'paper' | 'surface' | 'sunken' | 'menstrual' | 'follicular' | 'ovulatory' | 'luteal' | 'ink';

const TINT: Record<SectionTint, string> = {
  paper: '',
  surface: 'bg-surface',
  sunken: 'bg-surface-sunken',
  menstrual: 'bg-menstrual-tint',
  follicular: 'bg-follicular-tint',
  ovulatory: 'bg-ovulatory-tint',
  luteal: 'bg-luteal-tint',
  ink: 'bg-ink text-paper',
};

interface SectionProps {
  children: ReactNode;
  tint?: SectionTint;
  /** Narrower measure, for sections that are mostly prose. */
  narrow?: boolean;
  id?: string;
  className?: string;
}

export function Section({
  children,
  tint = 'paper',
  narrow = false,
  id,
  className = '',
}: SectionProps) {
  return (
    <section id={id} className={`${TINT[tint]} ${className}`}>
      <div className={`mx-auto px-6 py-16 sm:px-8 sm:py-24 ${narrow ? 'max-w-2xl' : 'max-w-5xl'}`}>
        {children}
      </div>
    </section>
  );
}

interface SectionHeadProps {
  eyebrow?: string;
  title: string;
  body?: string;
  /** Centre it — used sparingly, for the page's turning points. */
  centered?: boolean;
  /** On an ink section the muted tones have to lighten, not darken. */
  onDark?: boolean;
}

export function SectionHead({
  eyebrow,
  title,
  body,
  centered = false,
  onDark = false,
}: SectionHeadProps) {
  return (
    <header className={`${centered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}`}>
      {eyebrow && (
        <p className={`eyebrow ${onDark ? 'text-primary-soft' : 'text-primary'}`}>{eyebrow}</p>
      )}
      <h2
        className={`mt-3 font-display text-[clamp(1.75rem,4vw,2.5rem)] leading-[1.1] tracking-[-0.02em] ${
          onDark ? 'text-paper' : 'text-ink'
        }`}
      >
        {title}
      </h2>
      {body && (
        <p
          className={`mt-4 text-[1.0625rem] leading-relaxed ${
            onDark ? 'text-paper/75' : 'text-ink-soft'
          }`}
        >
          {body}
        </p>
      )}
    </header>
  );
}
