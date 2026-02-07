const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

let token: string | null = null;

export function setToken(t: string) {
  token = t;
}

export function getToken() {
  return token;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { message?: string }).message || res.statusText);
  }
  return res.json();
}

export const api = {
  auth: {
    telegram: (initData: string) =>
      request<{ accessToken: string; user: unknown; type: string }>('/api/auth/telegram', {
        method: 'POST',
        body: JSON.stringify({ initData }),
      }),
  },
  products: {
    list: (params?: Record<string, string>) => {
      const q = new URLSearchParams(params).toString();
      return request<{ items: Product[]; total: number }>(`/api/client/products${q ? `?${q}` : ''}`);
    },
    categories: () => request<string[]>('/api/client/products/categories'),
    one: (id: string) => request<Product>(`/api/client/products/${id}`),
  },
  cart: {
    get: () => request<CartDraft | null>('/api/client/orders/cart'),
    save: (items: CartItem[]) =>
      request<CartDraft>('/api/client/orders/cart', { method: 'POST', body: JSON.stringify({ items }) }),
  },
  orders: {
    create: (body: CreateOrderBody) =>
      request<OrderRequest>('/api/client/orders', { method: 'POST', body: JSON.stringify(body) }),
    list: (params?: { limit?: string; offset?: string }) => {
      const q = new URLSearchParams(params as Record<string, string>).toString();
      return request<{ items: OrderRequest[]; total: number }>(`/api/client/orders${q ? `?${q}` : ''}`);
    },
    one: (id: string) => request<OrderRequest>(`/api/client/orders/${id}`),
  },
};

export interface Product {
  id: string;
  name: string;
  code?: string;
  category?: string;
  unit: string;
  imageUrl?: string;
  type?: string;
  prices?: { value: number }[];
  stockLevels?: { quantity: number }[];
}

export interface CartDraft {
  id: string;
  items: CartItem[];
}

export interface CartItem {
  productId: string;
  quantity: number;
  comment?: string;
}

export interface CreateOrderBody {
  items: CartItem[];
  deliveryInfo?: { workingHours?: string; deliveryTime?: string; howToArrive?: string; notes?: string };
  comment?: string;
  idempotencyKey?: string;
}

export interface OrderRequest {
  id: string;
  number: number;
  status: string;
  comment?: string;
  deliveryInfo?: Record<string, string>;
  items: OrderItem[];
  customer?: unknown;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  product?: Product;
  quantity: number;
  priceSnapshot?: number;
  comment?: string;
}
