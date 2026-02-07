import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, OrderRequest } from '../api';

const STATUS_LABEL: Record<string, string> = {
  NEW: 'Новая',
  IN_PROGRESS: 'В работе',
  CONFIRMED: 'Подтверждена',
  SENT_TO_WAREHOUSE: 'На складе',
  DONE: 'Выполнена',
  CANCELED: 'Отменена',
};

export default function Orders() {
  const [data, setData] = useState<{ items: OrderRequest[]; total: number } | null>(null);

  useEffect(() => {
    api.orders.list().then(setData);
  }, []);

  if (!data) return <div style={{ padding: 24 }}>Загрузка…</div>;

  return (
    <div style={{ padding: 16, paddingBottom: 80 }}>
      <Link to="/" style={{ display: 'inline-block', marginBottom: 12, color: 'var(--tg-theme-button-color)' }}>← Каталог</Link>
      <h2 style={{ margin: '0 0 16px' }}>Мои заказы</h2>
      {data.items.length === 0 ? (
        <p style={{ color: '#666' }}>Пока нет заказов.</p>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {data.items.map((o) => {
            const total = (o.items ?? []).reduce((s, i) => s + Number(i.priceSnapshot ?? 0) * Number(i.quantity), 0);
            return (
              <li key={o.id} style={{ marginBottom: 12 }}>
                <Link
                  to={`/orders/${o.id}`}
                  style={{
                    display: 'block',
                    padding: 12,
                    background: 'var(--tg-theme-secondary-bg-color)',
                    borderRadius: 12,
                    textDecoration: 'none',
                    color: 'inherit',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 600 }}>№ {o.number}</span>
                    <span style={{ fontSize: 14, color: '#666' }}>{STATUS_LABEL[o.status] ?? o.status}</span>
                  </div>
                  <div style={{ fontSize: 14, color: '#666', marginTop: 4 }}>{total} ₽ · {new Date(o.createdAt).toLocaleDateString('ru')}</div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
