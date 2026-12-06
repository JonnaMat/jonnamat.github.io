import {
  createStore,
  useStore,
  type StoreApi,
  type UseBoundStore,
} from "zustand";
import {
  allEntries,
  cardSlug,
  findEntryByCardSlug,
  ResearchEntry,
  toDetailEntry,
} from "../data/research";
import { cardPath, parseRoute, type Route } from "../router";

const detailEntries = allEntries.map(toDetailEntry);

function detailEntryForSlug(slug: string): ResearchEntry | null {
  const entry = findEntryByCardSlug(slug);
  return entry ? toDetailEntry(entry) : null;
}

// Detail entries are keyed by link slug locally, or id for external content.
function slugForCard(card: ResearchEntry): string {
  return card.link.includes("://") ? card.id : card.link;
}

function readRoute(): Route {
  if (typeof window === "undefined") return { type: "home" };
  return parseRoute(window.location.pathname);
}

const initialRoute = readRoute();
const initialCard =
  initialRoute.type === "card" ? detailEntryForSlug(initialRoute.slug) : null;
const resolvedInitialRoute: Route =
  initialRoute.type === "card" && !initialCard
    ? { type: "not-found" }
    : initialRoute;

interface ResearchStore {
  route: Route;
  cards: ResearchEntry[];
  previewCard: ResearchEntry | null;
  openPreview: (card: ResearchEntry) => void;
  closePreview: () => void;
  navigateToCard: (cardId: string) => void;
  syncFromLocation: () => void;
}

const researchStore = createStore<ResearchStore>((set, get) => ({
  route: resolvedInitialRoute,
  cards: detailEntries,
  previewCard: initialCard,

  openPreview: (card) => {
    const slug = slugForCard(card);
    set({ previewCard: card, route: { type: "card", slug } });

    if (typeof window !== "undefined") {
      window.history.pushState(null, "", cardPath(slug));
    }
  },

  closePreview: () => {
    set({ previewCard: null, route: { type: "home" } });

    if (typeof window !== "undefined" && window.location.pathname !== "/") {
      window.history.replaceState(null, "", "/");
    }
  },

  navigateToCard: (cardId) => {
    const card = get().cards.find((candidate) => candidate.id === cardId);
    if (card) get().openPreview(card);
  },

  syncFromLocation: () => {
    if (typeof window === "undefined") return;

    // Old links used ?card=<id>. Redirect them to the clean path.
    const params = new URLSearchParams(window.location.search);
    const legacyCardId = params.get("card");
    if (legacyCardId) {
      const legacyEntry = findEntryByCardSlug(legacyCardId);
      const cleanPath = legacyEntry ? cardPath(cardSlug(legacyEntry)) : "/";
      window.history.replaceState(null, "", cleanPath);
    }

    const route = parseRoute(window.location.pathname);
    if (route.type === "card") {
      const card = detailEntryForSlug(route.slug);
      set({
        route: card ? route : { type: "not-found" },
        previewCard: card,
      });
      return;
    }

    set({ route, previewCard: null });
  },
}));

// Zustand defaults to the captured initial state as the SSR snapshot. Prerender
// sets the route before rendering, so point the snapshot at the live state.
type ResearchStoreApi = StoreApi<ResearchStore> & {
  getServerState?: () => ResearchStore;
};

(researchStore as ResearchStoreApi).getServerState = researchStore.getState;

function useResearchStoreBase(): ResearchStore;
function useResearchStoreBase<T>(selector: (state: ResearchStore) => T): T;
function useResearchStoreBase<T>(
  selector?: (state: ResearchStore) => T,
): T | ResearchStore {
  return selector ? useStore(researchStore, selector) : useStore(researchStore);
}

export const useResearchStore = Object.assign(
  useResearchStoreBase,
  researchStore,
) as UseBoundStore<StoreApi<ResearchStore>> & ResearchStoreApi;
