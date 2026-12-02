import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { marked } from 'marked';

// Posts del blog — viven DENTRO del repo del site, como los docs.
// Nombre de archivo: YYYY-MM-DD-slug.md — la fecha sale del nombre,
// el título del primer `# ` del markdown.
const BLOG_DIR = resolve(process.cwd(), 'src/content/blog');

export interface BlogEntry {
  slug: string;
  file: string;
  title: string;
  date: string;
  html: string;
  excerpt: string;
}

function firstTitle(md: string, fallback: string): string {
  const m = md.match(/^#\s+(.+)$/m);
  return m ? m[1].trim() : fallback;
}

function firstParagraph(md: string): string {
  const lines = md.split('\n');
  let pastTitle = false;
  for (const line of lines) {
    if (!pastTitle) {
      if (line.startsWith('# ')) pastTitle = true;
      continue;
    }
    const t = line.trim();
    if (!t || t.startsWith('**') && t.endsWith('**') && t.length < 30) continue;
    if (t.startsWith('#') || t.startsWith('```') || t.startsWith('-')) return '';
    return t.length > 200 ? t.slice(0, 197) + '…' : t;
  }
  return '';
}

export function getPosts(): BlogEntry[] {
  if (!existsSync(BLOG_DIR)) return [];
  return readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .reverse() // fecha descendente — el prefijo ISO ordena solo
    .map((f) => {
      const raw = readFileSync(resolve(BLOG_DIR, f), 'utf8');
      const base = f.replace(/\.md$/, '');
      const m = base.match(/^(\d{4}-\d{2}-\d{2})-(.+)$/);
      const date = m ? m[1] : '';
      const slug = m ? m[2] : base;
      return {
        slug,
        file: f,
        title: firstTitle(raw, slug),
        date,
        html: marked.parse(raw) as string,
        excerpt: firstParagraph(raw),
      };
    });
}
