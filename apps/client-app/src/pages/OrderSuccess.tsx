import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, OrderRequest } from '../api';

export default function OrderSuccess() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderRequest | null>(null);

  useEffect(() => {
    if (!id) return;
    api.orders.one(id).then(setOrder);
  }, [id]);

  if (!order) return <div style={{ padding: 24 }}>Загрузка…</div>;

  return (
    <div style={{ padding: 24, textAlign: 'center' }}>
      <h2 style={{ color: 'var(--tg-theme-button-color)' }}>Заявка отправлена</h2>
      <p style={{ fontSize: 18, fontWeight: 600 }}>№ {order.number}</p>
      <p style={{ color: '#666' }}>Менеджер свяжется с вами для подтверждения.</p>
      <Link to="/" style={{ display: 'inline-block', marginTop: 16, padding: 12, background: 'var(--tg-theme-button-color)', color: 'var(--tg-theme-button-text-color)', borderRadius: 8, textDecoration: 'none' }}>
        В каталог
      </Link>
      <Link to="/orders" style={{ display: 'block', marginTop: 8, color: 'var(--tg-theme-button-color)' }}>Мои заказы</Link>
    </div>
  );
}
