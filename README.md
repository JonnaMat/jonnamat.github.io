<div align="center">
  <h1 style="font-size: 28px; margin: 10px 0;">Jonna Matthiesen</h1>
  <p>Model- and system-level deep learning optimization</p>
  <p>
    <a href="https://jonnamat.github.io/">
      <img alt="Live Demo" src="https://img.shields.io/badge/Live%20Demo-View%20Site-green?style=for-the-badge" />
    </a>
  </p>
</div>

## About

A scrollable research portfolio covering work on **deep learning model optimization**: efficient LLM inference, structured pruning, quantization, hardware-aware deployment, and vision-language-action models. It collects publications, writing and applied work, open-source contributions, talks, and recognition. Entries with local content open in the detail view at a clean path such as `/cards/flashhead-deep-dive/`; entries marked `external: true` link straight out. Every route is statically prerendered with page metadata, JSON-LD, and a sitemap for search engines.

## Adding content

All content lives in `src/data/research.ts`. Add an object to the relevant section:

```ts
{
  id: "unique-id",
  kind: "paper", // paper | thesis | writing | case-study | software | talk | award | pr
  title: "Title",
  summary: "One-line description.",
  link: "https://...", // or a local slug such as "flashhead-deep-dive"
  date: "18 Nov 2026", // optional label, e.g. "18 Nov 2026" or "Case study"
  updated: "10 Dec 2026", // optional, drives dateModified and sitemap lastmod
  keywords: ["search term", "another term"], // optional, detail-page metadata
  repo: "owner/name", // optional, shown with the date
}
```

Use `external: true` to link straight out instead of opening a detail view (as the pull-request entries do). Optional `summaryEmphasis` lists exact phrases from `summary` that should appear in the accent color. The hero summary and interests are controlled by the `heroSummary` and `heroInterests` constants in the same file. Leave either empty to hide it.

Put extra entries in a section's optional `expands` array to show them behind labelled expanders, for example `{ label: "Projects", entries: [...] }`. Keep dated lists in descending order by hand. Adding a new section to `sections` automatically adds a navigation link. Local detail pages are markdown files in `src/data/cards/`. A card can set its own `description`, `keywords`, and `updated` in frontmatter; the page metadata merges those with the entry fields. Add a `## FAQ` section with `###` questions to emit matching `FAQPage` JSON-LD automatically.

## Development

```bash
npm install
npm run dev
```

```bash
npm run build
```

`npm run build` typechecks, builds the client and an SSR bundle, then prerenders `/`, every `/cards/<slug>/` page, `404.html`, and `sitemap.xml`. It also emits `feed.xml`, `llms.txt`, `llms-full.txt`, and a Markdown twin at `/cards/<slug>/index.md` for each local article, linked from the HTML head. Run `npm run preview` to inspect the static output.
