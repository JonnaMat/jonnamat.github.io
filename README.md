<div align="center">
  <h1 style="font-size: 28px; margin: 10px 0;">Jonna Matthiesen</h1>
  <p>Research portfolio on deep learning model optimization, efficient inference, and edge AI.</p>
  <p>
    <a href="https://jonnamat.github.io/lab/">
      <img alt="Live Demo" src="https://img.shields.io/badge/Live%20Demo-View%20Site-green?style=for-the-badge" />
    </a>
  </p>
</div>

<p align="center">
  <a href="https://creativecommons.org/licenses/by/4.0/">
    <img alt="License" src="https://img.shields.io/badge/License-CC%20BY%204.0-blue.svg" />
  </a>
  <a href="https://react.dev/">
    <img alt="React" src="https://img.shields.io/badge/React-18.2-blue.svg" />
  </a>
  <a href="https://zustand-demo.pmnd.rs/">
    <img alt="Zustand" src="https://img.shields.io/badge/Zustand-4.5-purple.svg" />
  </a>
  <a href="https://tailwindcss.com/">
    <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind%20CSS-3.4-cyan.svg" />
  </a>
</p>



## About

A scrollable research portfolio covering work on **deep learning model optimization**: efficient LLM inference, structured pruning, quantization, hardware-aware deployment, and vision-language-action models. It collects publications, writing and applied work, open-source contributions, talks, and recognition. Entries with local content open an enlarged detail view.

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
  repo: "owner/name", // optional, shown next to the date
}
```

Use `external: true` to link straight out instead of opening a detail view (as the pull-request entries do). Put extra entries in a section's optional `expands` array to show them behind labelled expanders, for example `{ label: "Projects", entries: [...] }`. Keep dated lists in descending order by hand. Adding a new section to `sections` automatically adds a navigation link. Local detail pages are markdown files in `src/data/cards/`.

## Development

```bash
npm install
npm run dev
```

```bash
npm run build
```


## License

This project is available under **CC BY 4.0** (Creative Commons Attribution 4.0).

See [creativecommons.org/licenses/by/4.0](https://creativecommons.org/licenses/by/4.0/) for details.
