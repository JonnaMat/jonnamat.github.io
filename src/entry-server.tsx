import { renderToString } from "react-dom/server";
import App from "./App";
import {
  cardSlug,
  findEntryByCardSlug,
  routableEntries,
  toDetailEntry,
} from "./data/research";
import {
  getCardMetadata,
  getHomeMetadata,
  type PageMetadata,
} from "./data/metadata";
import { cardPath, parseRoute } from "./router";
import { useResearchStore } from "./store/researchStore";

export {
  buildFeed,
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildMarkdownFiles,
} from "./data/agentFiles";

export interface PrerenderRoute {
  path: string;
  metadata: PageMetadata;
}

/** Every static page the build should emit. */
export function getRoutes(): PrerenderRoute[] {
  return [
    { path: "/", metadata: getHomeMetadata() },
    ...routableEntries.map((entry) => ({
      path: cardPath(cardSlug(entry)),
      metadata: getCardMetadata(entry),
    })),
  ];
}

export function render(pathname: string): string {
  const route = parseRoute(pathname);
  const entry =
    route.type === "card" ? findEntryByCardSlug(route.slug) : undefined;

  useResearchStore.setState({
    route:
      route.type === "card" && !entry ? { type: "not-found" } : route,
    previewCard: entry ? toDetailEntry(entry) : null,
  });

  return renderToString(<App />);
}
