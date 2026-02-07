import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, Product } from '../api';

export default function Catalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('');
  const [inStock, setInStock] = useState(false);

  useEffect(() => {
    const params: Record<string, string> = {};
    if (search) params.search = search;
    if (category) params.category = category;
    if (inStock) params.inStock = 'true';
    Promise.all([api.products.list(params), api.products.categories()])
      .then(([list, cats]) => {
        setProducts(list.items);
        setCategories(cats || []);
      })
      .finally(() => setLoading(false));
  }, [search, category, inStock]);

  const price = (p: Product) => p.prices?.[0]?.value;
  const stock = (p: Product) => (p.stockLevels ?? []).reduce((s, l) => s + Number(l.quantity), 0);

  return (
    <div style={{ paddingBottom: 80 }}>
      <header style={{ padding: 12, background: 'var(--tg-theme-secondary-bg-color)', position: 'sticky', top: 0, zIndex: 1 }}>
        <input
          type="search"
          placeholder="Поиск…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #ddd' }}
        />
        <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
            В наличии
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{ padding: 6, borderRadius: 6 }}
          >
            <option value="">Все категории</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </header>

      {loading ? (
        <div style={{ padding: 24, textAlign: 'center' }}>Загрузка каталога…</div>
      ) : products.length === 0 ? (
        <div style={{ padding: 24, textAlign: 'center', color: '#666' }}>Нет товаров</div>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 12 }}>
          {products.map((p) => (
            <li key={p.id} style={{ marginBottom: 12 }}>
              <Link
                to={`/product/${p.id}`}
                style={{
                  display: 'flex',
                  gap: 12,
                  padding: 12,
                  background: 'var(--tg-theme-secondary-bg-color)',
                  borderRadius: 12,
                  textDecoration: 'none',
                  color: 'inherit',
                }}
              >
                {p.imageUrl && (
                  <img src={p.imageUrl} alt="" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8 }} />
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600 }}>{p.name}</div>
                  <div style={{ fontSize: 14, color: '#666' }}>
                    {price(p) != null ? `${Number(price(p))} ₽ / ${p.unit}` : p.unit}
                    {stock(p) > 0 && ` · В наличии: ${stock(p)}`}
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, display: 'flex', gap: 8, padding: 12, background: 'var(--tg-theme-bg-color)', borderTop: '1px solid #eee' }}>
        <Link to="/cart" style={{ flex: 1, padding: 12, background: 'var(--tg-theme-button-color)', color: 'var(--tg-theme-button-text-color)', textAlign: 'center', borderRadius: 8, textDecoration: 'none' }}>
          Корзина
        </Link>
        <Link to="/orders" style={{ flex: 1, padding: 12, background: 'var(--tg-theme-secondary-bg-color)', color: 'var(--tg-theme-text-color)', textAlign: 'center', borderRadius: 8, textDecoration: 'none' }}>
          Мои заказы
        </Link>
      </nav>
    </div>
  );
}
