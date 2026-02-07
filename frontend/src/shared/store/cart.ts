import { create } from 'zustand';

export interface CartItem {
  productId: string;
  quantity: number;
  comment?: string;
}

interface CartState {
  items: CartItem[];
  add: (productId: string, quantity?: number, comment?: string) => void;
  update: (productId: string, quantity: number, comment?: string) => void;
  remove: (productId: string) => void;
  setItems: (items: CartItem[]) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  add: (productId, quantity = 1, comment) => {
    set((state) => {
      const existing = state.items.find((i) => i.productId === productId);
      const next = existing
        ? state.items.map((i) =>
            i.productId === productId ? { ...i, quantity: i.quantity + quantity, comment: comment ?? i.comment } : i
          )
        : [...state.items, { productId, quantity, comment }];
      return { items: next };
    });
  },
  update: (productId, quantity, comment) => {
    if (quantity <= 0) {
      get().remove(productId);
      return;
    }
    set((state) => ({
      items: state.items.map((i) =>
        i.productId === productId ? { ...i, quantity, comment: comment ?? i.comment } : i
      ),
    }));
  },
  remove: (productId) => {
    set((state) => ({ items: state.items.filter((i) => i.productId !== productId) }));
  },
  setItems: (items) => set({ items }),
  clear: () => set({ items: [] }),
}));
