import { ChevronLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Markdown } from '@/components/content/Markdown';
import { Card, Eyebrow } from '@/components/ui/Card';
import { Loading, Skeleton } from '@/components/ui/Skeleton';
import { useReadable } from '@/hooks/useReadable';

/** The in-app reading view for both knowledge articles and Sivi's posts. */
export default function Reader() {
  const { kind, slug = '' } = useParams();
  const { isPending, readable } = useReadable(kind, slug);

  if (isPending) {
    return (
      <Loading label="Opening this piece">
        <Skeleton className="h-7 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </Loading>
    );
  }

  return (
    <article className="space-y-6">
      <Link
        to={`/app/learn${readable ? `?section=${readable.section}` : ''}`}
        className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-pill pr-3 pl-1 text-sm font-medium text-ink-soft hover:bg-surface-sunken"
      >
        <ChevronLeft aria-hidden className="size-5" /> Learn
      </Link>

      {readable ? (
        <>
          <header>
            <Eyebrow>{readable.eyebrow}</Eyebrow>
            <h1 className="mt-2 font-display text-title text-ink">{readable.title}</h1>
            {readable.byline && <p className="mt-2 text-sm text-muted">{readable.byline}</p>}
          </header>
          <Markdown source={readable.body} />
        </>
      ) : (
        <Card tone="quiet" className="p-5">
          <p className="text-[15px] leading-relaxed text-ink-soft">
            This piece isn't available — it may have been taken down for an update.
          </p>
        </Card>
      )}
    </article>
  );
}
