import { Link } from 'react-router-dom';
import { useBlog, useKnowledge } from '@/hooks/useContent';
import { Skeleton } from '@/components/ui/Skeleton';
import { LEARN_TEASER } from '@/site/copy';

/**
 * A few real pieces from the library, on the landing page.
 *
 * It fetches in the browser, so the prerendered HTML carries placeholders
 * rather than today's titles — which is the right trade: this is a taste of
 * the library, and the page's substance is the static copy around it. The
 * library's own page is where the pieces are listed in full.
 */
export function LearnPreview({ className = '' }: { className?: string }) {
  const knowledge = useKnowledge();
  const posts = useBlog('user');

  const items = [
    ...(posts.data ?? []).map((post) => ({
      to: `/learn/post/${post.slug}`,
      title: post.title,
      kind: 'From Sivi',
    })),
    ...(knowledge.data ?? []).map((article) => ({
      to: `/learn/article/${article.slug}`,
      title: article.title,
      kind: 'Basics',
    })),
  ].slice(0, 4);

  if (knowledge.isPending || posts.isPending) {
    return (
      <div className={`grid gap-3 sm:grid-cols-2 ${className}`} role="status">
        <span className="sr-only">Loading the library</span>
        {[0, 1, 2, 3].map((slot) => (
          <div key={slot} className="rounded-card bg-surface p-5 ring-1 ring-line/70">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="mt-3 h-5 w-3/4" />
          </div>
        ))}
      </div>
    );
  }

  // An error here is not worth a scare on a marketing page: the section's own
  // copy and its link to the library still stand on their own.
  if (!items.length) {
    return <p className={`text-[15px] text-ink-soft ${className}`}>{LEARN_TEASER.empty}</p>;
  }

  return (
    <ul className={`grid gap-3 sm:grid-cols-2 ${className}`}>
      {items.map((item) => (
        <li key={item.to}>
          <Link
            to={item.to}
            className="block h-full rounded-card bg-surface p-5 ring-1 ring-line/70 transition-colors hover:bg-surface-sunken"
          >
            <span className="eyebrow text-muted">{item.kind}</span>
            <span className="mt-2 block font-display text-lg leading-snug text-ink">
              {item.title}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
