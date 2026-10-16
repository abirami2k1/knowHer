import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Loading, Skeleton } from '@/components/ui/Skeleton';
import { useBlog, useKnowledge } from '@/hooks/useContent';
import { Section, SectionHead } from '@/site/components/Section';
import { LEARN_PAGE } from '@/site/copy';

interface Piece {
  to: string;
  title: string;
  meta?: string;
}

/**
 * The public library. The same pieces the app shows, laid out to be read on a
 * wide screen and to be found by a search engine — which is the whole reason
 * the content endpoints stopped asking for a sign-in.
 */
export default function PublicLearn() {
  const knowledge = useKnowledge();
  const forUsers = useBlog('user');
  const forSupporters = useBlog('supporter');
  const isPending = knowledge.isPending || forUsers.isPending || forSupporters.isPending;

  const articles = knowledge.data ?? [];
  const basics: Piece[] = articles
    .filter((article) => article.category !== 'supporters')
    .map((article) => ({ to: `/learn/article/${article.slug}`, title: article.title }));
  const supporterArticles: Piece[] = articles
    .filter((article) => article.category === 'supporters')
    .map((article) => ({ to: `/learn/article/${article.slug}`, title: article.title }));

  const toPiece = (post: { slug: string; title: string; publishedAt: string }): Piece => ({
    to: `/learn/post/${post.slug}`,
    title: post.title,
    meta: new Date(post.publishedAt).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
  });

  return (
    <>
      <Section>
        <SectionHead
          eyebrow={LEARN_PAGE.eyebrow}
          title={LEARN_PAGE.title}
          body={LEARN_PAGE.intro}
        />
      </Section>

      <Section tint="surface" className="!pt-0">
        {isPending ? (
          <Loading label="Loading the library">
            <div className="grid gap-4 sm:grid-cols-2">
              {[0, 1, 2, 3].map((slot) => (
                <div key={slot} className="rounded-card bg-paper p-6 ring-1 ring-line/70">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="mt-3 h-4 w-1/3" />
                </div>
              ))}
            </div>
          </Loading>
        ) : (
          <div className="space-y-16">
            <Shelf heading={LEARN_PAGE.sections.basics} pieces={basics} />
            <Shelf heading={LEARN_PAGE.sections.sivi} pieces={(forUsers.data ?? []).map(toPiece)} />
            <Shelf
              heading={LEARN_PAGE.sections.supporters}
              pieces={[...supporterArticles, ...(forSupporters.data ?? []).map(toPiece)]}
            />
          </div>
        )}
      </Section>
    </>
  );
}

function Shelf({ heading, pieces }: { heading: string; pieces: Piece[] }) {
  return (
    <section aria-label={heading}>
      <h2 className="eyebrow text-primary">{heading}</h2>
      {pieces.length === 0 ? (
        <p className="mt-4 text-[15px] text-muted">{LEARN_PAGE.empty}</p>
      ) : (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {pieces.map((piece) => (
            <li key={piece.to}>
              <Link
                to={piece.to}
                className="group flex h-full items-start gap-4 rounded-card bg-paper p-6 ring-1 ring-line/70 transition-colors hover:bg-surface-sunken"
              >
                <span className="flex-1">
                  <span className="block font-display text-xl leading-snug text-ink">
                    {piece.title}
                  </span>
                  {piece.meta && (
                    <span className="mt-1.5 block text-sm text-muted">{piece.meta}</span>
                  )}
                </span>
                <ArrowRight
                  aria-hidden
                  className="mt-1 size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
