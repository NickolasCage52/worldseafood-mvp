import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ManagerOrder } from '../api';

const STATUS_LABEL: Record<string, string> = {
  NEW: 'Новая',
  IN_PROGRESS: 'В работе',
  CONFIRMED: 'Подтверждена',
  SENT_TO_WAREHOUSE: 'На складе',
  DONE: 'Выполнена',
  CANCELED: 'Отменена',
};

const STATUSES = ['NEW', 'IN_PROGRESS', 'CONFIRMED', 'SENT_TO_WAREHOUSE', 'DONE', 'CANCELED'];

export default function OrdersList() {
  const [data, setData] = useState<{ items: ManagerOrder[]; total: number } | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');

  useEffect(() => {
    api.orders.list({ status: statusFilter || undefined }).then(setData);
  }, [statusFilter]);

  if (!data) return <div style={{ padding: 24 }}>Загрузка…</div>;

  return (
    <div style={{ padding: 16, paddingBottom: 80 }}>
      <h2 style={{ margin: '0 0 12px' }}>Заявки</h2>
      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        style={{ width: '100%', padding: 10, marginBottom: 16, borderRadius: 8, border: '1px solid #ddd' }}
      >
        <option value="">Все статусы</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>{STATUS_LABEL[s] ?? s}</option>
        ))}
      </select>
      {data.items.length === 0 ? (
        <p style={{ color: '#666' }}>Нет заявок</p>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {data.items.map((o) => {
            const total = (o.items ?? []).reduce((s, i) => s + Number(i.priceSnapshot ?? 0) * Number(i.quantity), 0);
            const customer = o.customer;
            const name = [customer?.firstName, customer?.lastName].filter(Boolean).join(' ') || customer?.organizationName || '—';
            return (
              <li key={o.id} style={{ marginBottom: 12 }}>
                <Link
                  to={`/orders/${o.id}`}
                  style={{
                    display: 'block',
                    padding: 12,
                    background: o.status === 'NEW' ? '#e8f4fd' : 'var(--tg-theme-secondary-bg-color)',
                    borderRadius: 12,
                    textDecoration: 'none',
                    color: 'inherit',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 600 }}>№ {o.number}</span>
                    <span style={{ fontSize: 14, color: '#666' }}>{STATUS_LABEL[o.status] ?? o.status}</span>
                  </div>
                  <div style={{ fontSize: 14, color: '#666', marginTop: 4 }}>{name} · {total} ₽</div>
                  <div style={{ fontSize: 12, color: '#999', marginTop: 2 }}>{new Date(o.createdAt).toLocaleString('ru')}</div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
