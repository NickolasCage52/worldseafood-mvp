const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

let token: string | null = null;

export function setToken(t: string) {
  token = t;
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
  orders: {
    list: (params?: { status?: string; limit?: string; offset?: string }) => {
      const q = new URLSearchParams(params as Record<string, string>).toString();
      return request<{ items: ManagerOrder[]; total: number }>(`/api/manager/orders${q ? `?${q}` : ''}`);
    },
    one: (id: string) => request<ManagerOrder>(`/api/manager/orders/${id}`),
    updateStatus: (id: string, status: string, reason?: string) =>
      request<ManagerOrder>(`/api/manager/orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, reason }),
      }),
    updateItems: (id: string, items: { productId: string; quantity: number; comment?: string }[]) =>
      request<ManagerOrder>(`/api/manager/orders/${id}/items`, {
        method: 'PATCH',
        body: JSON.stringify({ items }),
      }),
    addComment: (id: string, body: string) =>
      request<unknown>(`/api/manager/orders/${id}/comments`, {
        method: 'POST',
        body: JSON.stringify({ body }),
      }),
  },
  moysklad: {
    sendOrder: (orderId: string) =>
      request<{ id: string; href: string }>('/api/manager/moysklad/send-order', {
        method: 'POST',
        body: JSON.stringify({ orderId }),
      }),
  },
};

export interface ManagerOrder {
  id: string;
  number: number;
  status: string;
  comment?: string;
  deliveryInfo?: Record<string, string>;
  items: { id: string; productId: string; product?: { name: string }; quantity: number; priceSnapshot?: number; comment?: string }[];
  customer?: { firstName?: string; lastName?: string; username?: string; contactPhone?: string; organizationName?: string };
  statusHistory?: { status: string; reason?: string; createdAt: string }[];
  comments?: { body: string; authorType: string; createdAt: string }[];
  moyskladDemandId?: string;
  moyskladDemandHref?: string;
  createdAt: string;
}
