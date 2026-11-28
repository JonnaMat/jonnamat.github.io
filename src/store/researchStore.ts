import { create } from "zustand";
import {
  allEntries,
  ResearchEntry,
  toDetailEntry,
} from "../data/research";

const CARD_URL_PARAM = "card";

const readCardIdFromUrl = (): string | null =>
  new URLSearchParams(window.location.search).get(CARD_URL_PARAM);

const writeCardIdToUrl = (cardId: string | null) => {
  const url = new URL(window.location.href);
  if (cardId) {
    url.searchParams.set(CARD_URL_PARAM, cardId);
  } else {
    url.searchParams.delete(CARD_URL_PARAM);
  }
  window.history.replaceState(null, "", url);
};

interface ResearchStore {
  cards: ResearchEntry[];
  previewCard: ResearchEntry | null;
  openPreview: (card: ResearchEntry) => void;
  openPreviewFromUrl: () => void;
  closePreview: () => void;
  navigateToCard: (cardId: string) => void;
}

const detailEntries = allEntries.map(toDetailEntry);

export const useResearchStore = create<ResearchStore>((set, get) => ({
  cards: detailEntries,
  previewCard: null,

  openPreview: (card) => {
    set({ previewCard: card });
    writeCardIdToUrl(card.id);
  },

  openPreviewFromUrl: () => {
    const cardId = readCardIdFromUrl();
    if (!cardId) return;

    const card = get().cards.find((candidate) => candidate.id === cardId);
    if (card) {
      set({ previewCard: card });
    } else {
      writeCardIdToUrl(null);
    }
  },

  closePreview: () => {
    set({ previewCard: null });
    writeCardIdToUrl(null);
  },

  navigateToCard: (cardId) => {
    const card = get().cards.find((candidate) => candidate.id === cardId);
    if (!card) return;

    set({ previewCard: card });
    writeCardIdToUrl(card.id);
  },
}));
