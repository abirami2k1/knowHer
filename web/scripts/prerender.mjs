/**
 * Turns the public routes into real HTML files, after `vite build`.
 *
 * Without this the site is an empty <div id="root"> to anything that does not
 * run JavaScript — which is every social preview bot, and a search engine on
 * a bad day. Making Sivi's writing public achieves nothing if nothing can read
 * it, so this is part of the build rather than an optimisation.
 *
 * It also writes sitemap.xml and robots.txt, which must agree with the router:
 * everything public is listed, and /app — which is somebody's private cycle
 * data — is disallowed.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, '..', 'dist');

const SITE_URL = (process.env.VITE_SITE_URL ?? 'https://knowher.app').replace(/\/$/, '');

/** Per-page <head>. Written for a stranger reading a search result. */
const META = {
  '/': {
    title: 'knowHer — a warm, fearless period & cycle companion',
    description:
      'Track your period, chart ovulation the way a practitioner teaches it, and plan life in sync with your cycle. Honest about what it cannot know.',
  },
  '/method': {
    title: 'How the cycle charting works · knowHer',
    description:
      'Coverline, thermal shift and cervical mucus, explained. Rule-based and explainable — and ovulation is only ever confirmed after it has happened.',
  },
  '/about': {
    title: 'About knowHer',
    description:
      'Built solo by a founder with PCOD, with holistic women’s health practitioner Sivaranjani Ganapathy. Why irregular cycles are not an edge case here.',
  },
  '/privacy': {
    title: 'Privacy and your data · knowHer',
    description:
      'What knowHer stores, where it lives, and how to take a copy or delete all of it. In plain words, written to be read.',
  },
  '/learn': {
    title: 'Learn — cycle basics and Sivi’s writing · knowHer',
    description:
      'Judgment-free answers about your cycle, from a holistic women’s health practitioner. Free to read, no account needed.',
  },
};

const STATIC_PATHS = Object.keys(META);

/** Where the published library is read from at build time. Optional — see below. */
const API_URL = (process.env.VITE_API_URL ?? '').replace(/\/$/, '');

/** First sentence or so of a piece, for the search result and the link preview. */
function summarise(markdown) {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length > 155 ? `${plain.slice(0, 152).trimEnd()}…` : plain;
}

async function getJson(path) {
  const response = await fetch(`${API_URL}${path}`);
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  const body = await response.json();
  if (!body.success) throw new Error(`${path} answered an error envelope`);
  return body.data;
}

/**
 * Every published piece, if the API is reachable.
 *
 * Deliberately best-effort: a build on a laptop with no API running, or in CI
 * with no database, still produces the whole site — it just produces it
 * without the library's individual pages prerendered. A missing API must never
 * fail a deploy. The trade is that publishing a new post needs a rebuild
 * before that post has its own static page; until then it is still readable,
 * just client-rendered.
 */
async function loadLibrary() {
  if (!API_URL) {
    console.log('prerender: VITE_API_URL not set — skipping the library pages');
    return [];
  }
  try {
    const [articles, forUsers, forSupporters] = await Promise.all([
      getJson('/knowledge'),
      getJson('/blog?audience=user'),
      getJson('/blog?audience=supporter'),
    ]);

    const pieces = articles.map((article) => ({
      kind: 'article',
      slug: article.slug,
      title: article.title,
      description: summarise(article.bodyMarkdown),
      seed: { kind: 'article', slug: article.slug, article },
    }));

    const seen = new Set();
    for (const summary of [...forUsers, ...forSupporters]) {
      if (seen.has(summary.slug)) continue; // an 'both' post appears in both lists
      seen.add(summary.slug);
      const post = await getJson(`/blog/${encodeURIComponent(summary.slug)}`);
      pieces.push({
        kind: 'post',
        slug: post.slug,
        title: post.title,
        description: summarise(post.bodyMarkdown),
        seed: { kind: 'post', slug: post.slug, post },
      });
    }
    return pieces;
  } catch (error) {
    console.log(`prerender: could not read the library (${error.message}) — skipping its pages`);
    return [];
  }
}

function head({ title, description, canonical, article = false }) {
  const escape = (value) =>
    value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  return [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<link rel="canonical" href="${escape(canonical)}" />`,
    `<meta property="og:type" content="${article ? 'article' : 'website'}" />`,
    `<meta property="og:site_name" content="knowHer" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:url" content="${escape(canonical)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escape(title)}" />`,
    `<meta name="twitter:description" content="${escape(description)}" />`,
  ].join('\n    ');
}

/**
 * Clears the prerendered markup before paint on any route that is NOT one of
 * the prerendered ones. A static host serves index.html for unknown paths, so
 * /app/log would otherwise show a frame of the landing page before React
 * mounts and replaces it.
 */
function swapGuard(prerendered) {
  return `<script>(function(){var p=location.pathname.replace(/\\/$/,'')||'/';if(${JSON.stringify(
    prerendered,
  )}.indexOf(p)===-1){var r=document.getElementById('root');if(r)r.innerHTML='';}})();</script>`;
}

async function main() {
  const { render, renderPiece } = await import(join(dist, '..', 'dist-ssr', 'entry-server.js'));
  const template = await readFile(join(dist, 'index.html'), 'utf8');
  const library = await loadLibrary();

  const pages = [
    ...STATIC_PATHS.map((path) => ({ path, meta: META[path], markup: () => render(path) })),
    ...library.map((piece) => ({
      path: `/learn/${piece.kind}/${piece.slug}`,
      meta: {
        title: `${piece.title} · knowHer`,
        description: piece.description,
        article: true,
      },
      markup: () => renderPiece(piece.seed),
    })),
  ];
  const prerendered = pages.map((page) => page.path);

  for (const page of pages) {
    const canonical = `${SITE_URL}${page.path === '/' ? '/' : page.path}`;
    const html = template
      // The template's own description is replaced, not joined by a second one.
      .replace(/\s*<meta name="description"[^>]*>/, '')
      .replace(/<title>.*?<\/title>/, head({ ...page.meta, canonical }))
      .replace(
        '<div id="root"></div>',
        `<div id="root">${page.markup()}</div>${swapGuard(prerendered)}`,
      );

    const file =
      page.path === '/' ? join(dist, 'index.html') : join(dist, page.path.slice(1), 'index.html');
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, html);
    console.log(`prerendered ${page.path}`);
  }

  const urls = prerendered
    .map(
      (path) =>
        `  <url><loc>${SITE_URL}${path === '/' ? '/' : path}</loc><changefreq>${
          path === '/learn' ? 'weekly' : 'monthly'
        }</changefreq></url>`,
    )
    .join('\n');
  await writeFile(
    join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );

  // /app is her private cycle data. It is behind a sign-in anyway, but a
  // crawler has no business walking it, and the sitemap must never list it.
  await writeFile(
    join(dist, 'robots.txt'),
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /app',
      'Disallow: /onboarding',
      'Disallow: /login',
      'Disallow: /signup',
      'Disallow: /forgot-password',
      '',
      `Sitemap: ${SITE_URL}/sitemap.xml`,
      '',
    ].join('\n'),
  );

  console.log(`wrote sitemap.xml and robots.txt for ${SITE_URL}`);
}

main().catch((error) => {
  console.error('prerender failed:', error);
  process.exit(1);
});
