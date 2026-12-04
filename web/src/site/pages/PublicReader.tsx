import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Markdown } from '@/components/content/Markdown';
import { Loading, Skeleton } from '@/components/ui/Skeleton';
import { useReadable } from '@/hooks/useReadable';
import { Section } from '@/site/components/Section';
import { CLOSING } from '@/site/copy';

/**
 * Reading one piece, on the open web. Same content as the in-app reader (the
 * lookup is shared), given a wider measure and the site's chrome — and, at the
 * end, the one invitation a reader who got this far has earned.
 */
export default function PublicReader() {
  const { kind, slug = '' } = useParams();
  const { isPending, readable } = useReadable(kind, slug);

  if (isPending) {
    return (
      <Section narrow>
        <Loading label="Opening this piece">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </Loading>
      </Section>
    );
  }

  if (!readable) {
    return (
      <Section narrow>
        <h1 className="font-display text-[clamp(1.75rem,4vw,2.5rem)] text-ink">
          This piece isn’t here
        </h1>
        <p className="mt-4 text-[1.0625rem] leading-relaxed text-ink-soft">
          It may have been taken down for an update. The rest of the library is still open.
        </p>
        <BackToLibrary className="mt-8" />
      </Section>
    );
  }

  return (
    <>
      <Section narrow>
        <BackToLibrary className="mb-8" />
        <article>
          <header>
            <p className="eyebrow text-primary">{readable.eyebrow}</p>
            <h1 className="mt-3 font-display text-[clamp(2rem,5vw,3rem)] leading-[1.08] tracking-[-0.02em] text-ink">
              {readable.title}
            </h1>
            {readable.byline && <p className="mt-4 text-sm text-muted">{readable.byline}</p>}
          </header>
          <div className="mt-10 text-[1.0625rem] leading-[1.75]">
            <Markdown source={readable.body} />
          </div>
        </article>
      </Section>

      <Section tint="surface" narrow className="text-center">
        <h2 className="font-display text-[clamp(1.5rem,3.5vw,2rem)] leading-tight text-ink">
          {CLOSING.title}
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-[1.0625rem] leading-relaxed text-ink-soft">
          {CLOSING.body}
        </p>
        <Link
          to={CLOSING.primary.to}
          className="mt-8 inline-flex min-h-12 items-center rounded-pill bg-primary px-7 font-medium text-paper transition-colors hover:bg-primary/90"
        >
          {CLOSING.primary.label}
        </Link>
      </Section>
    </>
  );
}

function BackToLibrary({ className = '' }: { className?: string }) {
  return (
    <Link
      to="/learn"
      className={`-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-pill pr-3 pl-2 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-sunken hover:text-ink ${className}`}
    >
      <ArrowLeft aria-hidden className="size-4" /> All of Learn
    </Link>
  );
}
