import type { APIRoute } from 'astro';
import { getDocs } from '../lib/docs';
import { getPosts } from '../lib/blog';

// Sitemap generado en build — sin dependencias, siempre al día con
// docs y blog porque se deriva de las mismas fuentes que las páginas.
export const GET: APIRoute = ({ site }) => {
  const base = site?.href.replace(/\/$/, '') ?? 'https://proxea.dev';

  const urls: { loc: string; lastmod?: string }[] = [
    { loc: '/' },
    { loc: '/analyze' },
    { loc: '/services' },
    { loc: '/wordpress-security' },
    { loc: '/sample-audit' },
    { loc: '/docs' },
    ...getDocs().map((d) => ({ loc: `/docs/${d.slug}` })),
    { loc: '/blog' },
    ...getPosts().map((p) => ({ loc: `/blog/${p.slug}`, lastmod: p.date || undefined })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${base}${u.loc}</loc>${u.lastmod ? `
    <lastmod>${u.lastmod}</lastmod>` : ''}
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
