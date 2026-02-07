import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api, OrderRequest } from '../api';

const STATUS_LABEL: Record<string, string> = {
  NEW: 'Новая',
  IN_PROGRESS: 'В работе',
  CONFIRMED: 'Подтверждена',
  SENT_TO_WAREHOUSE: 'На складе',
  DONE: 'Выполнена',
  CANCELED: 'Отменена',
};

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<OrderRequest | null>(null);
  const [copying, setCopying] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.orders.one(id).then(setOrder);
  }, [id]);

  if (!order) return <div style={{ padding: 24 }}>Загрузка…</div>;

  const total = (order.items ?? []).reduce((s, i) => s + Number(i.priceSnapshot ?? 0) * Number(i.quantity), 0);

  return (
    <div style={{ padding: 16, paddingBottom: 80 }}>
      <Link to="/orders" style={{ display: 'inline-block', marginBottom: 12, color: 'var(--tg-theme-button-color)' }}>← Заказы</Link>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Заявка № {order.number}</h2>
        <span style={{ fontSize: 14, color: '#666' }}>{STATUS_LABEL[order.status] ?? order.status}</span>
      </div>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {(order.items ?? []).map((i) => (
          <li key={i.id} style={{ padding: '12px 0', borderBottom: '1px solid #eee' }}>
            <div>{i.product?.name ?? i.productId}</div>
            <div style={{ fontSize: 14, color: '#666' }}>{i.quantity} × {Number(i.priceSnapshot ?? 0)} ₽ = {Number(i.priceSnapshot ?? 0) * i.quantity} ₽</div>
          </li>
        ))}
      </ul>
      <p style={{ fontWeight: 600, marginTop: 12 }}>Итого: {total} ₽</p>
      {order.comment && <p style={{ color: '#666' }}>Комментарий: {order.comment}</p>}
      {order.deliveryInfo && (
        <div style={{ marginTop: 12, fontSize: 14, color: '#666' }}>
          {order.deliveryInfo.workingHours && <div>Время работы: {order.deliveryInfo.workingHours}</div>}
          {order.deliveryInfo.deliveryTime && <div>Доставка: {order.deliveryInfo.deliveryTime}</div>}
          {order.deliveryInfo.howToArrive && <div>Как заехать: {order.deliveryInfo.howToArrive}</div>}
        </div>
      )}
      <button
        type="button"
        disabled={copying}
        onClick={() => {
          if (!order?.items?.length) return;
          setCopying(true);
          const items = order.items.map((i) => ({ productId: i.productId, quantity: i.quantity, comment: i.comment ?? undefined }));
          api.cart.save(items).then(() => navigate('/cart')).finally(() => setCopying(false));
        }}
        style={{ marginTop: 24, padding: 12, background: 'var(--tg-theme-secondary-bg-color)', border: 'none', borderRadius: 8, width: '100%' }}
      >
        {copying ? 'Копирую…' : 'Повторить заказ (скопировать в корзину)'}
      </button>
    </div>
  );
}
