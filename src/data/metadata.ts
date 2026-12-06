import { articleContent } from "./content";
import { cardSlug, Entry } from "./research";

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
  "pruning",
  "quantization",
  "edge AI",
  "FlashHead",
];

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
  jsonLd: Record<string, unknown>;
}

function absoluteUrl(path: string): string {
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

function toIsoDate(label?: string): string | undefined {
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

export function getHomeMetadata(): PageMetadata {
  return {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    path: "/",
    canonical: absoluteUrl("/"),
    type: "website",
    keywords: SITE_KEYWORDS,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      name: SITE_TITLE,
      description: SITE_DESCRIPTION,
      url: absoluteUrl("/"),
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
          "Vision-language-action models",
        ],
      },
    },
  };
}

export function getCardMetadata(entry: Entry): PageMetadata {
  const path = `/cards/${cardSlug(entry)}/`;
  const canonical = absoluteUrl(path);
  const description = entry.summary ?? entry.title;
  const linkSlug = entry.link.split("/").pop() ?? "";
  const image =
    CARD_IMAGES[cardSlug(entry)] ?? articleContent[linkSlug]?.image;
  const published = toIsoDate(entry.date);

  const article: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: entry.title,
    description,
    url: canonical,
    mainEntityOfPage: canonical,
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
    keywords: [...SITE_KEYWORDS, ...(entry.repo ? [entry.repo] : [])].join(
      ", ",
    ),
    articleSection: entry.kind,
  };

  if (published) article.datePublished = published;
  if (image) article.image = absoluteUrl(image);

  return {
    title: `${entry.title} | ${SITE_NAME}`,
    description,
    path,
    canonical,
    type: "article",
    keywords: SITE_KEYWORDS,
    image,
    imageAlt: image ? entry.title : undefined,
    published,
    jsonLd: article,
  };
}
