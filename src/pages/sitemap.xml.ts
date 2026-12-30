import type { APIRoute } from 'astro';
import { LANGS, LANG_CODES, PRIVACY_LANGS, langPath, type Lang } from '../i18n';
import { TOOL_SLUGS } from '../tools';

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://photo-collage.github.io');
  const abs = (p: string) => new URL(p, base).href;
  const pages: [string, Lang[]][] = [['', LANG_CODES], ...TOOL_SLUGS.map((s): [string, Lang[]] => [`${s}/`, LANG_CODES]), ['privacy/', PRIVACY_LANGS]];
  const urls = pages.flatMap(([page, langs]) => {
    const alternates = langs.map(
      (l) => `    <xhtml:link rel="alternate" hreflang="${LANGS[l].hreflang}" href="${abs(langPath(l) + page)}"/>`,
    ).join('\n');
    return langs.map((l) => `  <url>\n    <loc>${abs(langPath(l) + page)}</loc>\n${alternates}\n  </url>`);
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
