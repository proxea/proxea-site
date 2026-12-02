import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { marked } from 'marked';

// Docs públicos del producto — viven DENTRO del repo del site.
// Jamás se lee una ruta fuera de este repo: los docs internos de
// ingeniería/operación (proxea/docs) son privados por diseño y no
// deben aparecer en el build bajo ninguna circunstancia.
// Se resuelve desde process.cwd() (raíz del proyecto en builds Astro) —
// import.meta.url no es confiable acá porque el bundler reubica el módulo.
const DOCS_DIR = resolve(process.cwd(), 'src/content/docs');

export interface DocEntry {
  slug: string;
  file: string;
  title: string;
  html: string;
}

function firstTitle(md: string, fallback: string): string {
  const m = md.match(/^#\s+(.+)$/m);
  return m ? m[1].trim() : fallback;
}

export function getDocs(): DocEntry[] {
  if (!existsSync(DOCS_DIR)) return [];
  return readdirSync(DOCS_DIR)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((f) => {
      const raw = readFileSync(resolve(DOCS_DIR, f), 'utf8');
      const slug = f.replace(/\.md$/, '');
      return { slug, file: f, title: firstTitle(raw, slug), html: marked.parse(raw) as string };
    });
}
