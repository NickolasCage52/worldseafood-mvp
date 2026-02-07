import { create } from 'zustand';

export interface DeliveryInfo {
  workingHours?: string;
  deliveryTime?: string;
  howToArrive?: string;
  notes?: string;
}

export interface PlacedOrder {
  id: string;
  number: string;
  createdAt: string;
}

interface OrdersState {
  lastPlacedOrder: PlacedOrder | null;
  setLastPlacedOrder: (order: PlacedOrder | null) => void;
}

export const useOrdersStore = create<OrdersState>((set) => ({
  lastPlacedOrder: null,
  setLastPlacedOrder: (order) => set({ lastPlacedOrder: order }),
}));
