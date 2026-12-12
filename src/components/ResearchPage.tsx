import { useEffect, useRef, type ComponentType } from "react";
import {
  cardSlug,
  entryKindLabel,
  Entry,
  heroInterests,
  heroSummary,
  sections,
} from "../data/research";
import { cardPath } from "../router";
import { useResearchStore } from "../store/researchStore";
import { PreviewModal } from "./PreviewModal";
import {
  GitHubIcon,
  GoogleScholarIcon,
  HuggingFaceLogoIcon,
  LinkedInIcon,
} from "./Icons";

// Navigation is derived from the data, so adding a section adds a nav link.
const navItems = sections.map((section) => ({
  href: `#${section.id}`,
  label: section.navLabel ?? section.title,
}));

type SocialProfile = {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
};

const profiles: SocialProfile[] = [
  {
    label: "GitHub",
    href: "https://github.com/JonnaMat",
    icon: GitHubIcon,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/jonna-matthiesen/",
    icon: LinkedInIcon,
  },
  {
    label: "Hugging Face",
    href: "https://huggingface.co/JonnaMat",
    icon: HuggingFaceLogoIcon,
  },
  {
    label: "Google Scholar",
    href: "https://scholar.google.com/citations?user=K-6i1bQAAAAJ&hl=en",
    icon: GoogleScholarIcon,
  },
];

function renderSummary(summary: string, emphasis: string[] = []) {
  if (emphasis.length === 0) return summary;

  const phrases = [...emphasis].sort((a, b) => b.length - a.length);
  const escaped = phrases.map((phrase) =>
    phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  );
  const pattern = new RegExp(`(${escaped.join("|")})`, "g");

  return summary.split(pattern).map((part, index) =>
    phrases.includes(part) ? (
      <span key={index} className="text-dracula-green">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

function youtubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (
      parsed.hostname === "www.youtube.com" ||
      parsed.hostname === "youtube.com" ||
      parsed.hostname === "m.youtube.com"
    ) {
      return parsed.searchParams.get("v");
    }
    if (parsed.hostname === "youtu.be") {
      return parsed.pathname.slice(1) || null;
    }
  } catch {
    return null;
  }
  return null;
}

function EntryRow({ entry }: { entry: Entry }) {
  const navigateToCard = useResearchStore((state) => state.navigateToCard);
  const label = entry.date ?? entryKindLabel(entry);
  const videoId = youtubeId(entry.link);
  const thumbnail = videoId
    ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
    : null;

  const title = entry.external ? (
    <a
      href={entry.link}
      target="_blank"
      rel="noopener noreferrer"
      className="transition-colors hover:text-dracula-cyan"
    >
      {entry.title} <span aria-hidden="true">↗</span>
    </a>
  ) : (
    <a
      href={cardPath(cardSlug(entry))}
      onClick={(event) => {
        if (
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return;
        }
        event.preventDefault();
        navigateToCard(entry.id);
      }}
      className="text-left transition-colors hover:text-dracula-cyan"
    >
      {entry.title}
    </a>
  );

  return (
    <article className="border-t border-dracula-selection/40 py-5">
      <div className="whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.12em] text-dracula-comment">
        {label}
        {entry.repo && (
          <span className="normal-case tracking-normal text-dracula-cyan/70">
            {" · "}
            {entry.repo}
          </span>
        )}
      </div>

      <div className={`mt-2 ${thumbnail ? "sm:flex sm:items-start sm:gap-4" : ""}`}>
        {thumbnail && (
          <a
            href={entry.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group mb-3 block shrink-0 sm:mb-0"
            aria-label={`Watch ${entry.title} on YouTube`}
          >
            <img
              src={thumbnail}
              alt=""
              loading="lazy"
              className="aspect-video w-full rounded border border-dracula-selection/60 object-cover transition-opacity group-hover:opacity-90 sm:w-40"
            />
          </a>
        )}

        <div className="min-w-0">
          <h3 className="text-base font-medium leading-snug">{title}</h3>

          {entry.authors && (
            <p className="mt-1 text-xs text-dracula-comment">
              {entry.authors.join(", ")}
            </p>
          )}

          {entry.summary && (
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-dracula-foreground/60">
              {renderSummary(entry.summary, entry.summaryEmphasis)}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export function ResearchPage() {
  const previewCard = useResearchStore((state) => state.previewCard);
  const pageRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);

  // Snap each section rule to the nearest row of grid dots.
  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;

    const snapSectionRules = () => {
      const page = pageRef.current;
      if (!page) return;

      const pageTop = page.getBoundingClientRect().top;
      const sections = Array.from(
        main.querySelectorAll<HTMLElement>("[data-snap-section]"),
      );

      sections.forEach((section) =>
        section.style.setProperty("--rule-offset", "0px"),
      );

      // Work top-to-bottom: each adjustment shifts the sections below it.
      sections.forEach((section) => {
        const line = section.firstElementChild as HTMLElement | null;
        if (!line) return;

        const top = line.getBoundingClientRect().top - pageTop;
        const snapped = 12 + 24 * Math.round((top - 12) / 24);
        section.style.setProperty("--rule-offset", `${snapped - top}px`);
      });
    };

    const details = Array.from(
      main.querySelectorAll<HTMLDetailsElement>("details"),
    );
    details.forEach((element) =>
      element.addEventListener("toggle", snapSectionRules),
    );

    snapSectionRules();
    window.addEventListener("resize", snapSectionRules);
    return () => {
      window.removeEventListener("resize", snapSectionRules);
      details.forEach((element) =>
        element.removeEventListener("toggle", snapSectionRules),
      );
    };
  }, []);

  // Detail routes render only the article, so search engines see one topic
  // instead of the full portfolio repeated behind an overlay.
  if (previewCard) {
    return (
      <div className="canvas-grid min-h-screen bg-dracula-bg text-dracula-foreground selection:bg-dracula-purple/30">
        <h1 className="sr-only">{previewCard.title}</h1>
        <PreviewModal />
      </div>
    );
  }

  return (
    <div
      ref={pageRef}
      className="canvas-grid min-h-screen bg-dracula-bg text-dracula-foreground selection:bg-dracula-purple/30"
    >
      <header className="sticky top-0 z-40 border-b border-dracula-selection/50 bg-dracula-bg/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-6">
          <a
            href="#top"
            className="font-mono text-[11px] uppercase tracking-[0.18em] transition-colors hover:text-dracula-cyan"
          >
            Jonna Matthiesen
          </a>

          <nav
            aria-label="Sections"
            className="flex items-center gap-5 overflow-x-auto"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap text-xs text-dracula-comment transition-colors hover:text-dracula-foreground"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main ref={mainRef} className="mx-auto max-w-4xl px-6 pb-24">
        <section id="top" className="scroll-mt-20 pb-12 pt-16 md:pt-20">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-dracula-cyan">
            Research portfolio
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
            Jonna Matthiesen
          </h1>
          <p className="mt-2 text-lg text-dracula-foreground/80">
            Model- and system-level deep learning optimization
          </p>
          {heroSummary && (
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-dracula-foreground/70">
              {heroSummary}
            </p>
          )}
          {heroInterests && (
            <p className="mt-3 text-sm text-dracula-comment">
              Interests: {heroInterests}
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {profiles.map((profile) => (
              <a
                key={profile.href}
                href={profile.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-dracula-foreground/70 transition-colors hover:text-dracula-cyan"
              >
                {profile.label}{" "}
                <span aria-hidden="true" className="text-dracula-comment">
                  ↗
                </span>
              </a>
            ))}
          </div>
        </section>

        {sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            data-snap-section
            className="snapped-section scroll-mt-20 pb-10"
          >
            <div className="flex items-baseline justify-between gap-4 border-t border-dracula-selection/60 pt-6">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-dracula-cyan">
                {section.title}
              </h2>
              <span className="font-mono text-[11px] text-dracula-comment">
                {String(
                  section.entries.length +
                    (section.expands ?? []).reduce(
                      (count, group) => count + group.entries.length,
                      0,
                    ),
                ).padStart(2, "0")}
              </span>
            </div>

            {section.intro && (
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-dracula-foreground/60">
                {section.intro}
              </p>
            )}

            <div className="mt-4">
              {section.entries.map((entry) => (
                <EntryRow key={entry.id} entry={entry} />
              ))}
            </div>

            {section.expands?.map(
              (group) =>
                group.entries.length > 0 && (
                  <details
                    key={group.label}
                    className="group mt-2 border-t border-dracula-selection/40 pt-4"
                  >
                    <summary className="cursor-pointer list-none font-mono text-[11px] uppercase tracking-[0.12em] text-dracula-cyan transition-colors hover:text-dracula-green [&::-webkit-details-marker]:hidden">
                      {group.label} ({group.entries.length})
                      <span
                        aria-hidden="true"
                        className="ml-2 inline-block text-dracula-comment transition-transform group-open:rotate-90"
                      >
                        →
                      </span>
                    </summary>
                    <div className="mt-3">
                      {group.entries.map((entry) => (
                        <EntryRow key={entry.id} entry={entry} />
                      ))}
                    </div>
                  </details>
                ),
            )}
          </section>
        ))}
      </main>

      <footer className="border-t border-dracula-selection/60">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-8 text-xs text-dracula-comment">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {profiles.map((profile) => {
              const Icon = profile.icon;
              return (
                <a
                  key={profile.href}
                  href={profile.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition-colors hover:text-dracula-cyan"
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{profile.label}</span>
                </a>
              );
            })}
          </div>
          <p className="font-mono">
            Model- and system-level deep learning optimization
          </p>
        </div>
      </footer>

      {previewCard && <PreviewModal />}
    </div>
  );
}
