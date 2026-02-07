import { create } from 'zustand';
import { useCallback } from 'react';

export interface Toast {
  id: string;
  message: string;
  type?: 'success' | 'error' | 'info';
  duration?: number;
}

const ADD_TO_CART_TOAST_ID = 'add-to-cart';
const MAX_TOASTS = 2;
const DEFAULT_DURATION = 2500;

interface ToastState {
  toasts: Toast[];
  add: (message: string, type?: Toast['type'], duration?: number) => void;
  addDeduped: (id: string, message: string, type?: Toast['type'], duration?: number) => void;
  remove: (id: string) => void;
}

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  add: (message, type = 'info', duration = DEFAULT_DURATION) => {
    const id = Math.random().toString(36).slice(2);
    set((state) => ({
      toasts: [...state.toasts.slice(-(MAX_TOASTS - 1)), { id, message, type, duration }],
    }));
    if (duration > 0) {
      setTimeout(() => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })), duration);
    }
  },
  addDeduped: (dedupeId, message, type = 'info', duration = DEFAULT_DURATION) => {
    const { toasts } = get();
    const existing = toasts.find((t) => t.id === dedupeId);
    if (existing) {
      set((state) => ({
        toasts: state.toasts.map((t) =>
          t.id === dedupeId ? { ...t, message, type, duration } : t
        ),
      }));
    } else {
      set((state) => ({
        toasts: [...state.toasts.filter((t) => t.id !== dedupeId).slice(-(MAX_TOASTS - 1)), { id: dedupeId, message, type, duration }],
      }));
    }
    if (duration > 0) {
      setTimeout(() => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== dedupeId) })), duration);
    }
  },
  remove: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

export function useToast() {
  const add = useToastStore((s) => s.add);
  return useCallback(
    (message: string, type?: Toast['type'], duration?: number) => add(message, type, duration),
    [add]
  );
}

/** Use for add-to-cart: replaces existing toast instead of stacking */
export function useToastAddToCart() {
  const addDeduped = useToastStore((s) => s.addDeduped);
  return useCallback(
    () => addDeduped(ADD_TO_CART_TOAST_ID, 'Добавлено в корзину', 'success', 2000),
    [addDeduped]
  );
}

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  const remove = useToastStore((s) => s.remove);

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 flex flex-col gap-2 safe-bottom">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="alert"
          className={`rounded-xl px-4 py-3 shadow-lg ${
            t.type === 'success'
              ? 'bg-green-600 text-white'
              : t.type === 'error'
                ? 'bg-red-600 text-white'
                : 'bg-gray-900 text-white'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium">{t.message}</span>
            <button
              type="button"
              onClick={() => remove(t.id)}
              className="shrink-0 rounded p-1 hover:bg-white/20"
              aria-label="Закрыть"
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
