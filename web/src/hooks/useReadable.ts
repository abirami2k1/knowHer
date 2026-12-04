import { useBlogPost, useKnowledge } from '@/hooks/useContent';

const CATEGORY_LABEL: Record<string, string> = {
  basics: 'The basics',
  cycle: 'Your cycle',
  supporters: 'For supporters',
};

/** One piece to read, however it was stored. */
export interface Readable {
  eyebrow: string;
  title: string;
  byline?: string;
  body: string;
  /** Which Learn section it belongs to, for the way back. */
  section: 'basics' | 'sivi' | 'supporters';
}

/**
 * Resolves a /:kind/:slug pair to something readable, from either content type.
 *
 * Shared by the in-app reader and the public one: the piece is identical in
 * both places and only the chrome around it differs, so the lookup should not
 * exist twice and drift.
 */
export function useReadable(
  kind: string | undefined,
  slug: string,
): { isPending: boolean; readable?: Readable } {
  const isPost = kind === 'post';
  const knowledge = useKnowledge();
  const post = useBlogPost(slug);

  if (isPost) {
    const found = post.data;
    return {
      isPending: post.isPending,
      readable: found && {
        eyebrow: 'From Sivi',
        title: found.title,
        byline: [
          found.authorName,
          new Date(found.publishedAt).toLocaleDateString(undefined, {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          }),
        ]
          .filter(Boolean)
          .join(' · '),
        body: found.bodyMarkdown,
        section: found.audience === 'supporter' ? 'supporters' : 'sivi',
      },
    };
  }

  const article = knowledge.data?.find((candidate) => candidate.slug === slug);
  return {
    isPending: knowledge.isPending,
    readable: article && {
      eyebrow: CATEGORY_LABEL[article.category] ?? 'Learn',
      title: article.title,
      body: article.bodyMarkdown,
      section: article.category === 'supporters' ? 'supporters' : 'basics',
    },
  };
}
