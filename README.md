# proxea.dev

Marketing site and documentation for [Proxea](https://github.com/proxea/proxea) — the self-hosted zero-trust edge.

Built with [Astro](https://astro.build) + React + Tailwind.

## Development

```sh
npm install
npm run dev        # dev server at localhost:4321
npm run build      # production build to ./dist/
npm run preview    # preview the production build
```

## Structure

```text
src/
  pages/           # routes: index (landing), docs/, status
  components/      # landing sections + shared UI primitives
  components/site/ # nav, footer, logo
  content/docs/    # product documentation (markdown)
  layouts/         # base layout
```

The product documentation lives in `src/content/docs/` — corrections and
improvements there are especially welcome. For anything beyond wording or
docs fixes, please open an issue first.

## License

Content and code in this repository: [Apache-2.0](https://github.com/proxea/proxea/blob/main/LICENSE).
