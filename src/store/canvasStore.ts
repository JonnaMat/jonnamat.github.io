import Cookies from 'js-cookie';
import { create } from 'zustand';
import { CardData, DEFAULT_CARDS, DEFAULT_VIEWPORT, MAX_Z_INDEX } from '../data/initialCards';
import rawAnnotations from '../data/annotations.json';

const COOKIE_KEY = 'spatial-canvas-layout';
const COOKIE_EXPIRY = 30;
const CARD_URL_PARAM = 'card';

const readCardIdFromUrl = (): string | null =>
  new URLSearchParams(window.location.search).get(CARD_URL_PARAM);

const writeCardIdToUrl = (cardId: string | null) => {
  const url = new URL(window.location.href);
  if (cardId) {
    url.searchParams.set(CARD_URL_PARAM, cardId);
  } else {
    url.searchParams.delete(CARD_URL_PARAM);
  }
  window.history.replaceState(null, '', url);
};

export interface ArrowAnnotation {
  cardId: string;
  coordinate: { x: number; y: number };
  text: string;
  color?: string;
}

interface RawArrowAnnotation {
  cardId: string;
  coordinate: { x: number; y: number };
  text: string;
  color?: string;
}

interface CanvasStore {
  cards: CardData[];
  viewport: { offsetX: number; offsetY: number; scale: number };
  draggedCardId: string | null;
  maxZIndex: number;
  previewCard: CardData | null;
  annotations: ArrowAnnotation[];
  highlightedCardId: string | null;
  loadFromCookie: () => void;
  saveToCookie: () => void;
  clearCookie: () => void;
  bringToFront: (cardId: string) => void;
  updateCardPosition: (cardId: string, x: number, y: number) => void;
  finalizeDrag: (cardId: string) => void;
  setDragging: (cardId: string | null) => void;
  pan: (deltaX: number, deltaY: number) => void;
  zoom: (delta: number, mouseX?: number, mouseY?: number) => void;
  reset: () => void;
  openPreview: (card: CardData) => void;
  openPreviewFromUrl: () => void;
  closePreview: () => void;
  navigateToCard: (cardId: string) => void;
  clearHighlight: () => void;
}

const DEFAULT_ANNOTATIONS: ArrowAnnotation[] = (rawAnnotations as RawArrowAnnotation[]).map((annotation) => ({
  cardId: annotation.cardId,
  coordinate: {
    x: annotation.coordinate.x,
    y: annotation.coordinate.y,
  },
  text: annotation.text,
  color: annotation.color,
}));

const mergeCardsWithDefaults = (savedCards: CardData[]): CardData[] => {
  const savedById = new Map(savedCards.map((card) => [card.id, card]));

  return DEFAULT_CARDS.map((defaultCard) => {
    const savedCard = savedById.get(defaultCard.id);
    return savedCard ? { ...defaultCard, ...savedCard } : { ...defaultCard };
  });
};

const loadCardsFromCookie = (): CardData[] | null => {
  const saved = Cookies.get(COOKIE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved) as CardData[];
      return mergeCardsWithDefaults(parsed);
    } catch {
      return null;
    }
  }
  return null;
};

export const useCanvasStore = create<CanvasStore>((set, get) => ({
  cards: DEFAULT_CARDS,
  viewport: DEFAULT_VIEWPORT,
  draggedCardId: null,
  maxZIndex: 1,
  previewCard: null,
  annotations: DEFAULT_ANNOTATIONS,
  highlightedCardId: null,

  loadFromCookie: () => {
    const savedCards = loadCardsFromCookie();
    if (savedCards) {
      set({ cards: savedCards });
    }
  },

  saveToCookie: () => {
    const { cards } = get();
    Cookies.set(COOKIE_KEY, JSON.stringify(cards), { expires: COOKIE_EXPIRY });
  },

  clearCookie: () => {
    Cookies.remove(COOKIE_KEY);
  },

  bringToFront: (cardId: string) => {
    const { cards, maxZIndex, draggedCardId } = get();
    if (draggedCardId) return;

    const newMaxZ = Math.min(maxZIndex + 1, MAX_Z_INDEX);
    set({
      cards: cards.map((c) => (c.id === cardId ? { ...c, zIndex: newMaxZ } : c)),
      maxZIndex: newMaxZ,
    });
  },

  updateCardPosition: (cardId: string, x: number, y: number) => {
    const { cards, maxZIndex } = get();
    const newMaxZ = Math.min(maxZIndex + 1, MAX_Z_INDEX);
    set({
      cards: cards.map((c) =>
        c.id === cardId ? { ...c, x, y, zIndex: newMaxZ } : c
      ),
      maxZIndex: newMaxZ,
    });
  },

  finalizeDrag: (_cardId: string) => {
    get().saveToCookie();
  },

  setDragging: (cardId: string | null) => {
    set({ draggedCardId: cardId });
  },

  pan: (deltaX: number, deltaY: number) => {
    const { viewport } = get();
    set({
      viewport: {
        ...viewport,
        offsetX: viewport.offsetX + deltaX,
        offsetY: viewport.offsetY + deltaY,
      },
    });
  },

  zoom: (delta: number, mouseX?: number, mouseY?: number) => {
    const { viewport } = get();
    const oldScale = viewport.scale;
    const newScale = Math.min(Math.max(oldScale + delta, 0.5), 2);
    
    if (mouseX !== undefined && mouseY !== undefined) {
      const canvasX = (mouseX - viewport.offsetX) / oldScale;
      const canvasY = (mouseY - viewport.offsetY) / oldScale;
      const newOffsetX = mouseX - canvasX * newScale;
      const newOffsetY = mouseY - canvasY * newScale;
      set({
        viewport: {
          offsetX: newOffsetX,
          offsetY: newOffsetY,
          scale: newScale,
        },
      });
    } else {
      set({
        viewport: {
          ...viewport,
          scale: newScale,
        },
      });
    }
  },

  reset: () => {
    set({
      cards: DEFAULT_CARDS.map((c) => ({ ...c })),
      viewport: DEFAULT_VIEWPORT,
      maxZIndex: 1,
      draggedCardId: null,
      previewCard: null,
      annotations: DEFAULT_ANNOTATIONS,
    });
    get().clearCookie();
    writeCardIdToUrl(null);
  },

  openPreview: (card: CardData) => {
    set({ previewCard: card });
    writeCardIdToUrl(card.id);
  },

  openPreviewFromUrl: () => {
    const cardId = readCardIdFromUrl();
    if (!cardId) return;
    const card = get().cards.find((c) => c.id === cardId);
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

  navigateToCard: (cardId: string) => {
    const { cards, viewport, maxZIndex } = get();
    const targetCard = cards.find((c) => c.id === cardId);
    if (!targetCard) return;

    const newMaxZ = Math.min(maxZIndex + 1, MAX_Z_INDEX);
    
    const screenCenterX = window.innerWidth / 2;
    const screenCenterY = window.innerHeight / 2;
    
    const cardCenterX = targetCard.x + 150;
    const cardCenterY = targetCard.y + 50;
    
    const newOffsetX = screenCenterX - cardCenterX * viewport.scale;
    const newOffsetY = screenCenterY - cardCenterY * viewport.scale;

    writeCardIdToUrl(null);
    set({
      previewCard: null,
      highlightedCardId: cardId,
      maxZIndex: newMaxZ,
      cards: cards.map((c) => c.id === cardId ? { ...c, zIndex: newMaxZ } : c),
      viewport: {
        ...viewport,
        offsetX: newOffsetX,
        offsetY: newOffsetY,
      },
    });

    setTimeout(() => {
      get().clearHighlight();
    }, 3000);
  },

  clearHighlight: () => {
    set({ highlightedCardId: null });
  },
}));
