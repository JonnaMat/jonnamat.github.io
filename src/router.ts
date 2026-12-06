export type Route =
  | { type: "home" }
  | { type: "card"; slug: string }
  | { type: "not-found" };

/** Detail pages live under a readable, shareable path. */
export const CARD_PATH_PREFIX = "/cards/";

export function cardPath(slug: string): string {
  return `${CARD_PATH_PREFIX}${encodeURIComponent(slug)}/`;
}

export function parseRoute(pathname: string): Route {
  const normalized = pathname.replace(/\/+$/, "") || "/";

  if (normalized === "/") return { type: "home" };

  const match = normalized.match(/^\/cards\/([^/]+)$/);
  if (match) {
    try {
      return { type: "card", slug: decodeURIComponent(match[1]) };
    } catch {
      return { type: "not-found" };
    }
  }

  return { type: "not-found" };
}
