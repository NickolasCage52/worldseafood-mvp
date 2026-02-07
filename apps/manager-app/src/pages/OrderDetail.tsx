import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, ManagerOrder } from '../api';

const STATUS_LABEL: Record<string, string> = {
  NEW: 'Новая',
  IN_PROGRESS: 'В работу',
  CONFIRMED: 'Подтвердить',
  SENT_TO_WAREHOUSE: 'На складе',
  DONE: 'Выполнена',
  CANCELED: 'Отменить',
};

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<ManagerOrder | null>(null);
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);
  const [statusSending, setStatusSending] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    api.orders.one(id).then(setOrder);
  }, [id]);

  const setStatus = (status: string) => {
    if (!id) return;
    setStatusSending(status);
    api.orders.updateStatus(id, status).then(setOrder).finally(() => setStatusSending(null));
  };

  const sendToMoysklad = () => {
    if (!id) return;
    setSending(true);
    api.moysklad.sendOrder(id).then(() => api.orders.one(id).then(setOrder)).finally(() => setSending(false));
  };

  const addComment = () => {
    if (!id || !comment.trim()) return;
    api.orders.addComment(id, comment.trim()).then(() => {
      setComment('');
      return api.orders.one(id).then(setOrder);
    });
  };

  if (!order) return <div style={{ padding: 24 }}>Загрузка…</div>;

  const total = (order.items ?? []).reduce((s, i) => s + Number(i.priceSnapshot ?? 0) * Number(i.quantity), 0);
  const customer = order.customer;
  const canSendToMoysklad = order.status === 'CONFIRMED' && !order.moyskladDemandId;

  return (
    <div style={{ padding: 16, paddingBottom: 100 }}>
      <Link to="/" style={{ display: 'inline-block', marginBottom: 12, color: 'var(--tg-theme-button-color)' }}>← Список заявок</Link>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Заявка № {order.number}</h2>
        <span style={{ fontSize: 14, color: '#666' }}>{order.status}</span>
      </div>

      <section style={{ marginBottom: 20 }}>
        <h3 style={{ margin: '0 0 8px', fontSize: 14, color: '#666' }}>Клиент</h3>
        <div>
          {[customer?.firstName, customer?.lastName].filter(Boolean).join(' ')} {customer?.username && `@${customer.username}`}
        </div>
        {customer?.contactPhone && <div>Тел: {customer.contactPhone}</div>}
        {customer?.organizationName && <div>{customer.organizationName}</div>}
      </section>

      <section style={{ marginBottom: 20 }}>
        <h3 style={{ margin: '0 0 8px', fontSize: 14, color: '#666' }}>Позиции</h3>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {(order.items ?? []).map((i) => (
            <li key={i.id} style={{ padding: '8px 0', borderBottom: '1px solid #eee' }}>
              {i.product?.name ?? i.productId} — {i.quantity} × {Number(i.priceSnapshot ?? 0)} ₽
            </li>
          ))}
        </ul>
        <p style={{ fontWeight: 600, marginTop: 8 }}>Итого: {total} ₽</p>
      </section>

      {order.comment && <p style={{ color: '#666', marginBottom: 12 }}>Комментарий клиента: {order.comment}</p>}
      {order.deliveryInfo && (
        <div style={{ marginBottom: 12, fontSize: 14, color: '#666' }}>
          {order.deliveryInfo.workingHours && <div>Время работы: {order.deliveryInfo.workingHours}</div>}
          {order.deliveryInfo.deliveryTime && <div>Доставка: {order.deliveryInfo.deliveryTime}</div>}
          {order.deliveryInfo.howToArrive && <div>Как заехать: {order.deliveryInfo.howToArrive}</div>}
        </div>
      )}

      <section style={{ marginBottom: 20 }}>
        <h3 style={{ margin: '0 0 8px', fontSize: 14, color: '#666' }}>Статус</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {['IN_PROGRESS', 'CONFIRMED', 'CANCELED'].map((s) => (
            <button
              key={s}
              type="button"
              disabled={order.status === s || statusSending !== null}
              onClick={() => setStatus(s)}
              style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #ddd', background: order.status === s ? '#eee' : 'fff' }}
            >
              {STATUS_LABEL[s]}
            </button>
          ))}
        </div>
      </section>

      {canSendToMoysklad && (
        <button
          type="button"
          onClick={sendToMoysklad}
          disabled={sending}
          style={{ marginBottom: 20, width: '100%', padding: 12, background: 'var(--tg-theme-button-color)', color: 'var(--tg-theme-button-text-color)', border: 'none', borderRadius: 8 }}
        >
          {sending ? 'Отправка…' : 'Отправить в МойСклад'}
        </button>
      )}
      {order.moyskladDemandId && (
        <p style={{ fontSize: 14, color: '#666', marginBottom: 20 }}>
          В МойСклад: {order.moyskladDemandId}
          {order.moyskladDemandHref && <a href={order.moyskladDemandHref} target="_blank" rel="noreferrer" style={{ marginLeft: 8 }}>Открыть</a>}
        </p>
      )}

      <section style={{ marginBottom: 20 }}>
        <h3 style={{ margin: '0 0 8px', fontSize: 14, color: '#666' }}>Комментарии</h3>
        {(order.comments ?? []).map((c, i) => (
          <div key={i} style={{ padding: 8, background: '#f9f9f9', borderRadius: 8, marginBottom: 8, fontSize: 14 }}>
            {c.body} <span style={{ color: '#999' }}>{new Date(c.createdAt).toLocaleString('ru')}</span>
          </div>
        ))}
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <input
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Комментарий…"
            style={{ flex: 1, padding: 10, borderRadius: 8, border: '1px solid #ddd' }}
          />
          <button type="button" onClick={addComment} style={{ padding: '10px 16px', background: 'var(--tg-theme-button-color)', color: 'var(--tg-theme-button-text-color)', border: 'none', borderRadius: 8 }}>Добавить</button>
        </div>
      </section>

      {(order.statusHistory ?? []).length > 0 && (
        <section>
          <h3 style={{ margin: '0 0 8px', fontSize: 14, color: '#666' }}>История статусов</h3>
          {order.statusHistory!.map((h, i) => (
            <div key={i} style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>{h.status} — {new Date(h.createdAt).toLocaleString('ru')}</div>
          ))}
        </section>
      )}
    </div>
  );
}
