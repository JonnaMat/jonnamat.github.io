import { articleContent } from "./content";
import { loadCard } from "./cards/loader";
import {
  cardSlug,
  Entry,
  routableEntries,
  sectionForEntry,
} from "./research";

export const SITE_URL = "https://jonnamat.github.io";
export const SITE_NAME = "Jonna Matthiesen";
export const SITE_TITLE =
  "Jonna Matthiesen | Model- and system-level deep learning optimization";
export const SITE_DESCRIPTION =
  "Research on efficient deep learning: LLM inference acceleration, structured pruning, quantization, and hardware-aware deployment.";
export const SITE_KEYWORDS = [
  "Jonna Matthiesen",
  "deep learning",
  "model optimization",
  "LLM inference",
  "LLM optimization",
  "model compression",
  "pruning",
  "quantization",
  "edge AI",
  "hardware-aware deployment",
];

const HOME_KEYWORDS = [...SITE_KEYWORDS, "FlashHead"];

const PROFILE_URLS = [
  "https://github.com/JonnaMat",
  "https://www.linkedin.com/in/jonna-matthiesen/",
  "https://huggingface.co/JonnaMat",
  "https://scholar.google.com/citations?user=K-6i1bQAAAAJ&hl=en",
];

const CARD_IMAGES: Record<string, string> = {
  "opencode-on-android": "/opencode-android.jpg",
  "pi05-strix-halo": "/pi05/side-by-side-poster.jpg",
};

export interface PageMetadata {
  title: string;
  description: string;
  path: string;
  canonical: string;
  type: "website" | "article";
  keywords: string[];
  image?: string;
  imageAlt?: string;
  published?: string;
  updated?: string;
  /** Whether a Markdown twin exists at `<canonical>index.md`. */
  hasMarkdown?: boolean;
  jsonLd: Record<string, unknown> | Record<string, unknown>[];
}

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

const MONTHS: Record<string, string> = {
  jan: "01",
  feb: "02",
  mar: "03",
  apr: "04",
  may: "05",
  jun: "06",
  jul: "07",
  aug: "08",
  sep: "09",
  oct: "10",
  nov: "11",
  dec: "12",
};

export function toIsoDate(label?: string): string | undefined {
  if (!label) return undefined;

  const yearOnly = label.match(/^(\d{4})$/);
  if (yearOnly) return `${yearOnly[1]}-01-01`;

  const dayMonthYear = label.match(/^(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})$/);
  if (dayMonthYear) {
    const month = MONTHS[dayMonthYear[2].slice(0, 3).toLowerCase()];
    if (month) {
      return `${dayMonthYear[3]}-${month}-${dayMonthYear[1].padStart(2, "0")}`;
    }
  }

  const monthYear = label.match(/^([A-Za-z]{3,})\s+(\d{4})$/);
  if (monthYear) {
    const month = MONTHS[monthYear[1].slice(0, 3).toLowerCase()];
    if (month) return `${monthYear[2]}-${month}-01`;
  }

  return undefined;
}

function uniqueKeywords(values: (string | undefined)[]): string[] {
  const seen = new Set<string>();
  const keywords: string[] = [];

  for (const value of values) {
    const keyword = value?.trim();
    if (!keyword) continue;
    const key = keyword.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    keywords.push(keyword);
  }

  return keywords;
}

function stripMarkdown(value: string): string {
  return value
    .replace(/<[^>]+>/g, "")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[`*_>#\\$]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractFaq(body?: string): { question: string; answer: string }[] {
  if (!body) return [];

  const lines = body.split("\n");
  const start = lines.findIndex((line) =>
    /^##\s+(?:FAQ|Frequently asked questions)\s*$/i.test(line),
  );
  if (start === -1) return [];

  const sectionLines: string[] = [];
  for (let index = start + 1; index < lines.length; index += 1) {
    if (/^##\s+/.test(lines[index])) break;
    sectionLines.push(lines[index]);
  }

  const parts = sectionLines.join("\n").split(/^###\s+(.+)$/gm);
  const faq: { question: string; answer: string }[] = [];

  for (let index = 1; index < parts.length; index += 2) {
    const question = stripMarkdown(parts[index]);
    const answer = stripMarkdown(
      (parts[index + 1] ?? "").split(/\n\*Last updated/i)[0],
    );
    if (question && answer) faq.push({ question, answer });
  }

  return faq;
}

function youtubeId(url: string): string | undefined {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") {
      return parsed.pathname.slice(1) || undefined;
    }
    return parsed.searchParams.get("v") ?? undefined;
  } catch {
    return undefined;
  }
}

function websiteNode(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: absoluteUrl("/"),
    description: SITE_DESCRIPTION,
    inLanguage: "en",
    author: {
      "@type": "Person",
      name: SITE_NAME,
      url: absoluteUrl("/"),
    },
  };
}

export function getHomeMetadata(): PageMetadata {
  return {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    path: "/",
    canonical: absoluteUrl("/"),
    type: "website",
    keywords: HOME_KEYWORDS,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        name: SITE_TITLE,
        description: SITE_DESCRIPTION,
        url: absoluteUrl("/"),
        inLanguage: "en",
        isPartOf: {
          "@type": "WebSite",
          name: SITE_NAME,
          url: absoluteUrl("/"),
        },
        mainEntity: {
          "@type": "Person",
          name: SITE_NAME,
          url: absoluteUrl("/"),
          jobTitle: "Deep learning optimization researcher",
          description: SITE_DESCRIPTION,
          sameAs: PROFILE_URLS,
          knowsAbout: [
            "Deep learning optimization",
            "LLM inference",
            "Structured pruning",
            "Quantization",
            "Edge AI",
            "Vision-language models",
            "Vision-language-action models",
            "TensorRT",
            "vLLM",
            "Robotics",
          ],
        },
      },
      websiteNode(),
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Writing, publications, and open-source work",
        itemListElement: routableEntries.map((entry, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: entry.title,
          url: absoluteUrl(`/cards/${cardSlug(entry)}/`),
        })),
      },
    ],
  };
}

export function getCardMetadata(entry: Entry): PageMetadata {
  const slug = cardSlug(entry);
  const path = `/cards/${slug}/`;
  const canonical = absoluteUrl(path);
  const card = loadCard(slug);
  const frontmatter = card?.frontmatter;
  const linkSlug = entry.link.split("/").pop() ?? "";
  const description =
    entry.summary ??
    frontmatter?.description ??
    frontmatter?.hook ??
    entry.title;
  const image =
    CARD_IMAGES[slug] ??
    (frontmatter?.image?.trim() || undefined) ??
    articleContent[linkSlug]?.image;
  const imageAlt = image
    ? (frontmatter?.imageAlt ??
      articleContent[linkSlug]?.imageAlt ??
      entry.title)
    : undefined;
  const published = toIsoDate(entry.date);
  const updated =
    toIsoDate(entry.updated) ?? toIsoDate(frontmatter?.updated);
  const keywords = uniqueKeywords([
    ...(entry.keywords ?? []),
    ...(frontmatter?.keywords ?? []),
    ...(frontmatter?.tags ?? []),
    ...SITE_KEYWORDS,
    entry.repo,
  ]);
  const section = sectionForEntry(entry);
  const sectionName = section?.title ?? entry.kind;
  const sectionUrl = section
    ? `${absoluteUrl("/")}#${section.id}`
    : absoluteUrl("/");
  const wordCount = card
    ? card.body.trim().split(/\s+/).filter(Boolean).length
    : undefined;
  const faq = extractFaq(card?.body);

  const videoId = entry.kind === "talk" ? youtubeId(entry.link) : undefined;
  const articleType =
    entry.kind === "writing" || entry.kind === "pr"
      ? "BlogPosting"
      : entry.kind === "talk"
        ? "VideoObject"
        : entry.kind === "case-study" ||
            entry.kind === "software" ||
            entry.kind === "paper" ||
            entry.kind === "thesis"
          ? "TechArticle"
          : "Article";

  const article: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": articleType,
    name: entry.title,
    headline: entry.title,
    description,
    url: canonical,
    mainEntityOfPage: canonical,
    inLanguage: "en",
    author: {
      "@type": "Person",
      name: SITE_NAME,
      url: absoluteUrl("/"),
    },
    publisher: {
      "@type": "Person",
      name: SITE_NAME,
      url: absoluteUrl("/"),
    },
    isPartOf: {
      "@type": "WebSite",
      name: SITE_NAME,
      url: absoluteUrl("/"),
    },
    keywords: keywords.join(", "),
    articleSection: sectionName,
  };

  if (published) article.datePublished = published;
  if (updated) article.dateModified = updated;
  if (image) article.image = absoluteUrl(image);
  if (wordCount) article.wordCount = wordCount;

  if (videoId) {
    article.thumbnailUrl = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
    article.embedUrl = `https://www.youtube.com/embed/${videoId}`;
    article.contentUrl = entry.link;
    if (published) article.uploadDate = published;
  }

  const breadcrumb: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: absoluteUrl("/"),
      },
      ...(section
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: sectionName,
              item: sectionUrl,
            },
          ]
        : []),
      {
        "@type": "ListItem",
        position: section ? 3 : 2,
        name: entry.title,
        item: canonical,
      },
    ],
  };

  const jsonLd: Record<string, unknown>[] = [article, breadcrumb];

  if (faq.length > 0) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    });
  }

  return {
    title: `${entry.title} | ${SITE_NAME}`,
    description,
    path,
    canonical,
    type: "article",
    keywords,
    image,
    imageAlt,
    published,
    updated,
    hasMarkdown: Boolean(card),
    jsonLd,
  };
}
