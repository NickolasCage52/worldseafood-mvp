import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, CartDraft, Product } from '../api';

export default function Cart() {
  const navigate = useNavigate();
  const [cart, setCart] = useState<CartDraft | null>(null);
  const [products, setProducts] = useState<Record<string, Product>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deliveryInfo, setDeliveryInfo] = useState({ workingHours: '', deliveryTime: '', howToArrive: '', notes: '' });
  const [comment, setComment] = useState('');

  useEffect(() => {
    api.cart.get().then((c) => {
      setCart(c ?? null);
      if (c?.items?.length) {
        const ids = [...new Set(c.items.map((i) => i.productId))];
        Promise.all(ids.map((id) => api.products.one(id))).then((list) => {
          const map: Record<string, Product> = {};
          list.forEach((p) => (map[p.id] = p));
          setProducts(map);
        });
      }
      setLoading(false);
    });
  }, []);

  const updateQty = (productId: string, delta: number) => {
    if (!cart) return;
    const items = cart.items.map((i) =>
      i.productId === productId ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i
    ).filter((i) => i.quantity > 0);
    api.cart.save(items).then(setCart);
  };

  const submit = () => {
    if (!cart?.items?.length) return;
    setSubmitting(true);
    api.orders
      .create({
        items: cart.items,
        deliveryInfo: Object.values(deliveryInfo).some(Boolean) ? deliveryInfo : undefined,
        comment: comment || undefined,
      })
      .then((order) => navigate(`/order/success/${order.id}`))
      .finally(() => setSubmitting(false));
  };

  if (loading) return <div style={{ padding: 24 }}>Загрузка корзины…</div>;

  const items = cart?.items ?? [];
  let total = 0;
  items.forEach((i) => {
    const p = products[i.productId];
    const price = p?.prices?.[0]?.value;
    if (price != null) total += Number(price) * i.quantity;
  });

  return (
    <div style={{ padding: 16, paddingBottom: 120 }}>
      <Link to="/" style={{ display: 'inline-block', marginBottom: 12, color: 'var(--tg-theme-button-color)' }}>← Каталог</Link>
      <h2 style={{ margin: '0 0 16px' }}>Корзина</h2>

      {items.length === 0 ? (
        <p style={{ color: '#666' }}>Корзина пуста. <Link to="/">Перейти в каталог</Link></p>
      ) : (
        <>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {items.map((i) => {
              const p = products[i.productId];
              const price = p?.prices?.[0]?.value ?? 0;
              const sum = Number(price) * i.quantity;
              return (
                <li key={i.productId} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid #eee' }}>
                  <div style={{ flex: 1 }}>
                    <div>{p?.name ?? i.productId}</div>
                    <div style={{ fontSize: 14, color: '#666' }}>{price} ₽ × {i.quantity} = {sum} ₽</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <button type="button" onClick={() => updateQty(i.productId, -1)} style={{ width: 32, height: 32, borderRadius: 6, border: '1px solid #ddd' }}>−</button>
                    <span style={{ minWidth: 24, textAlign: 'center' }}>{i.quantity}</span>
                    <button type="button" onClick={() => updateQty(i.productId, 1)} style={{ width: 32, height: 32, borderRadius: 6, border: '1px solid #ddd' }}>+</button>
                  </div>
                </li>
              );
            })}
          </ul>

          <div style={{ position: 'sticky', bottom: 80, background: 'var(--tg-theme-bg-color)', padding: '12px 0', borderTop: '1px solid #eee' }}>
            <div style={{ marginBottom: 12, fontWeight: 600 }}>Итого: {total} ₽</div>
          </div>

          <section style={{ marginTop: 24 }}>
            <h3 style={{ marginBottom: 12 }}>Логистика</h3>
            <input placeholder="Время работы" value={deliveryInfo.workingHours} onChange={(e) => setDeliveryInfo((d) => ({ ...d, workingHours: e.target.value }))} style={{ width: '100%', padding: 10, marginBottom: 8, borderRadius: 8, border: '1px solid #ddd' }} />
            <input placeholder="Время доставки" value={deliveryInfo.deliveryTime} onChange={(e) => setDeliveryInfo((d) => ({ ...d, deliveryTime: e.target.value }))} style={{ width: '100%', padding: 10, marginBottom: 8, borderRadius: 8, border: '1px solid #ddd' }} />
            <input placeholder="Как заехать" value={deliveryInfo.howToArrive} onChange={(e) => setDeliveryInfo((d) => ({ ...d, howToArrive: e.target.value }))} style={{ width: '100%', padding: 10, marginBottom: 8, borderRadius: 8, border: '1px solid #ddd' }} />
            <input placeholder="Нюансы" value={deliveryInfo.notes} onChange={(e) => setDeliveryInfo((d) => ({ ...d, notes: e.target.value }))} style={{ width: '100%', padding: 10, marginBottom: 8, borderRadius: 8, border: '1px solid #ddd' }} />
          </section>
          <div style={{ marginTop: 16 }}>
            <label style={{ display: 'block', marginBottom: 4 }}>Комментарий к заказу</label>
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
          </div>
          <button
            type="button"
            onClick={submit}
            disabled={submitting}
            style={{ marginTop: 24, width: '100%', padding: 14, background: 'var(--tg-theme-button-color)', color: 'var(--tg-theme-button-text-color)', border: 'none', borderRadius: 12, fontSize: 16 }}
          >
            {submitting ? 'Отправка…' : 'Отправить заявку'}
          </button>
        </>
      )}
    </div>
  );
}
