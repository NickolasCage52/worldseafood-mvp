import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api, Product } from '../api';

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [comment, setComment] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.products.one(id).then(setProduct);
  }, [id]);

  const addToCart = () => {
    if (!product || !id) return;
    setAdding(true);
    api.cart
      .get()
      .then((cart) => {
        const items = cart?.items ?? [];
        const idx = items.findIndex((i) => i.productId === id);
        const newItems = [...items];
        if (idx >= 0) {
          newItems[idx] = { ...newItems[idx], quantity: newItems[idx].quantity + qty, comment: comment || undefined };
        } else {
          newItems.push({ productId: id, quantity: qty, comment: comment || undefined });
        }
        return api.cart.save(newItems);
      })
      .then(() => navigate('/cart'))
      .finally(() => setAdding(false));
  };

  if (!product) return <div style={{ padding: 24 }}>Загрузка…</div>;

  const price = product.prices?.[0]?.value;
  const stock = (product.stockLevels ?? []).reduce((s, l) => s + Number(l.quantity), 0);

  return (
    <div style={{ padding: 16, paddingBottom: 100 }}>
      <Link to="/" style={{ display: 'inline-block', marginBottom: 12, color: 'var(--tg-theme-button-color)' }}>← Каталог</Link>
      {product.imageUrl && (
        <img src={product.imageUrl} alt={product.name} style={{ width: '100%', maxHeight: 200, objectFit: 'cover', borderRadius: 12, marginBottom: 12 }} />
      )}
      <h1 style={{ margin: '0 0 8px' }}>{product.name}</h1>
      <p style={{ margin: 0, color: '#666' }}>
        {price != null ? `${Number(price)} ₽ / ${product.unit}` : product.unit}
        {stock > 0 && ` · В наличии: ${stock}`}
      </p>

      <div style={{ marginTop: 24 }}>
        <label style={{ display: 'block', marginBottom: 4 }}>Количество</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button type="button" onClick={() => setQty((n) => Math.max(1, n - 1))} style={{ width: 40, height: 40, borderRadius: 8, border: '1px solid #ddd' }}>−</button>
          <span style={{ minWidth: 32, textAlign: 'center' }}>{qty}</span>
          <button type="button" onClick={() => setQty((n) => n + 1)} style={{ width: 40, height: 40, borderRadius: 8, border: '1px solid #ddd' }}>+</button>
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        <label style={{ display: 'block', marginBottom: 4 }}>Комментарий к позиции (необязательно)</label>
        <input
          type="text"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Например: крупная рыба"
          style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #ddd' }}
        />
      </div>
      <button
        type="button"
        onClick={addToCart}
        disabled={adding}
        style={{
          marginTop: 24,
          width: '100%',
          padding: 14,
          background: 'var(--tg-theme-button-color)',
          color: 'var(--tg-theme-button-text-color)',
          border: 'none',
          borderRadius: 12,
          fontSize: 16,
        }}
      >
        {adding ? 'Добавляю…' : 'В корзину'}
      </button>
    </div>
  );
}
