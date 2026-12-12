import { loadCard } from "./cards/loader";
import {
  absoluteUrl,
  getCardMetadata,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  toIsoDate,
} from "./metadata";
import { cardSlug, Entry, routableEntries, sections } from "./research";

function entryUrl(entry: Entry): string {
  return entry.external
    ? entry.link
    : `${SITE_URL}/cards/${cardSlug(entry)}/`;
}

function allSectionEntries(): { title: string; entries: Entry[] }[] {
  return sections.map((section) => ({
    title: section.title,
    entries: [
      ...section.entries,
      ...(section.expands ?? []).flatMap((group) => group.entries),
    ],
  }));
}

function escapeXml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[character] ?? character,
  );
}

/** Compact index for LLM agents, following the llms.txt convention. */
export function buildLlmsTxt(): string {
  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `Research portfolio: ${absoluteUrl("/")}`,
    "",
  ];

  for (const section of allSectionEntries()) {
    lines.push(`## ${section.title}`, "");
    for (const entry of section.entries) {
      const summary = entry.summary ? `: ${entry.summary}` : "";
      lines.push(`- [${entry.title}](${entryUrl(entry)})${summary}`);
    }
    lines.push("");
  }

  lines.push(
    "## About",
    "",
    `${SITE_NAME} is a deep learning optimization researcher working on LLM inference, structured pruning, quantization, and hardware-aware deployment.`,
    "",
    "- [GitHub](https://github.com/JonnaMat)",
    "- [LinkedIn](https://www.linkedin.com/in/jonna-matthiesen/)",
    "- [Hugging Face](https://huggingface.co/JonnaMat)",
    "- [Google Scholar](https://scholar.google.com/citations?user=K-6i1bQAAAAJ&hl=en)",
    "",
    "## Machine-readable",
    "",
    `- [Full text of every page](${absoluteUrl("/llms-full.txt")})`,
    `- [RSS feed](${absoluteUrl("/feed.xml")})`,
    `- [Sitemap](${absoluteUrl("/sitemap.xml")})`,
    "",
  );

  return `${lines.join("\n").trim()}\n`;
}

/** Long-form companion with the full Markdown body of every local article. */
export function buildLlmsFullTxt(): string {
  const lines = [
    `# ${SITE_NAME} — Full text`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `Source: ${absoluteUrl("/")}`,
    "",
  ];

  for (const section of allSectionEntries()) {
    lines.push(`## ${section.title}`, "");

    for (const entry of section.entries) {
      const metadata = entry.external ? undefined : getCardMetadata(entry);
      const card = entry.external ? undefined : loadCard(cardSlug(entry));

      lines.push(`### ${entry.title}`, "", `URL: ${entryUrl(entry)}`);
      if (entry.date) lines.push(`Date: ${entry.date}`);
      if (metadata?.updated) lines.push(`Updated: ${metadata.updated}`);
      if (metadata?.keywords.length)
        lines.push(`Keywords: ${metadata.keywords.join(", ")}`);
      if (entry.summary) lines.push("", entry.summary);
      if (card) lines.push("", card.body.trim());
      lines.push("", "---", "");
    }
  }

  return `${lines.join("\n").trim()}\n`;
}

/** Markdown twin for each article page, linked from its HTML head. */
export function buildMarkdownFiles(): { path: string; content: string }[] {
  return routableEntries.flatMap((entry) => {
    const slug = cardSlug(entry);
    const card = loadCard(slug);
    if (!card) return [];

    const metadata = getCardMetadata(entry);
    const frontmatter = [
      "---",
      `title: ${JSON.stringify(entry.title)}`,
      `url: ${JSON.stringify(metadata.canonical)}`,
      ...(metadata.published
        ? [`date: ${JSON.stringify(metadata.published)}`]
        : []),
      ...(metadata.updated
        ? [`updated: ${JSON.stringify(metadata.updated)}`]
        : []),
      ...(metadata.description
        ? [`description: ${JSON.stringify(metadata.description)}`]
        : []),
      `keywords: ${JSON.stringify(metadata.keywords)}`,
      `tags: ${JSON.stringify(card.frontmatter.tags ?? [])}`,
      "---",
      "",
    ].join("\n");

    return [
      {
        path: `/cards/${slug}/index.md`,
        content: `${frontmatter}${card.body.trim()}\n`,
      },
    ];
  });
}

/** RSS 2.0 feed for local article pages. */
export function buildFeed(): string {
  const dated = routableEntries
    .map((entry) => ({
      entry,
      published: toIsoDate(entry.date),
      updated: toIsoDate(entry.updated),
    }))
    .filter(
      (
        item,
      ): item is { entry: Entry; published: string; updated: string | undefined } =>
        typeof item.published === "string",
    )
    .sort((a, b) => b.published.localeCompare(a.published));

  const items = dated
    .map(({ entry, published }) => {
      const canonical = `${SITE_URL}/cards/${cardSlug(entry)}/`;
      const pubDate = new Date(`${published}T00:00:00Z`).toUTCString();
      const categories = (entry.keywords ?? [])
        .map((keyword) => `      <category>${escapeXml(keyword)}</category>`)
        .join("\n");
      return [
        "    <item>",
        `      <title>${escapeXml(entry.title)}</title>`,
        `      <link>${canonical}</link>`,
        `      <guid isPermaLink="true">${canonical}</guid>`,
        `      <pubDate>${pubDate}</pubDate>`,
        ...(categories ? [categories] : []),
        `      <description>${escapeXml(entry.summary ?? entry.title)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const lastBuildDate = dated.length
    ? new Date(
        `${dated
          .map((item) => item.updated ?? item.published)
          .sort()
          .pop()}T00:00:00Z`,
      ).toUTCString()
    : new Date().toUTCString();

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${absoluteUrl("/")}</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>en</language>
    <atom:link href="${absoluteUrl("/feed.xml")}" rel="self" type="application/rss+xml" />
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
${items}
  </channel>
</rss>
`;
}
