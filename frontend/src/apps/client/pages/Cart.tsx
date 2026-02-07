import { Link } from 'react-router-dom';
import { useMemo, useEffect } from 'react';
import { QuantityControl } from '@/shared/components/QuantityControl';
import { useCartStore } from '@/shared/store/cart';
import { fetchProductById, type Product } from '@/shared/mock/products';
import { Skeleton } from '@/shared/ui/skeleton';
import { CatalogHeader } from '@/shared/components/CatalogHeader';
import { MenuSheet } from '@/shared/components/MenuSheet';
import { Button } from '@/shared/ui/button';
import { ShoppingCart } from 'lucide-react';
import { useState } from 'react';

export function Cart() {
  const { items, update, remove, clear } = useCartStore();
  const [products, setProducts] = useState<Record<string, Product>>({});
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  useEffect(() => {
    if (items.length === 0) {
      setProducts({});
      setLoading(false);
      return;
    }
    const ids = [...new Set(items.map((i) => i.productId))];
    Promise.all(ids.map((id) => fetchProductById(id)))
      .then((list) => {
        const map: Record<string, Product> = {};
        list.forEach((p) => p && (map[p.id] = p));
        setProducts(map);
      })
      .finally(() => setLoading(false));
  }, [items]);

  const { lines, totalSum, totalCount } = useMemo(() => {
    let sum = 0;
    let count = 0;
    const lines = items.map((item) => {
      const p = products[item.productId];
      const price = p?.price ?? 0;
      const lineSum = price * item.quantity;
      sum += lineSum;
      count += item.quantity;
      return { item, product: p, lineSum };
    });
    return { lines, totalSum: sum, totalCount: count };
  }, [items, products]);

  if (items.length === 0 && !loading) {
    return (
      <div className="min-h-screen bg-white">
        <CatalogHeader onMenuClick={() => setMenuOpen(true)} />
        <MenuSheet open={menuOpen} onClose={() => setMenuOpen(false)} />
        <div className="mx-auto max-w-lg px-4 pt-6 pb-8">
          <h1 className="mb-6 text-2xl font-bold text-gray-900">Корзина</h1>
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 py-16 text-center">
          <ShoppingCart className="h-16 w-16 text-gray-300" />
          <p className="mt-4 text-gray-500">Корзина пуста</p>
          <Link
            to="/client/catalog"
            className="mt-4 inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 font-medium text-white"
          >
            В каталог
          </Link>
        </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <CatalogHeader onMenuClick={() => setMenuOpen(true)} />
      <MenuSheet open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="mx-auto max-w-lg px-4 pt-6 pb-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Корзина</h1>
          <Button
            variant="ghost"
            size="sm"
            className="text-red-500 hover:bg-red-50 hover:text-red-600"
            onClick={() => setConfirmClearOpen(true)}
          >
            Очистить корзину
          </Button>
        </div>

      {loading ? (
        <ul className="space-y-4">
          {items.map((i) => (
            <li key={i.productId}>
              <Skeleton className="h-24 w-full rounded-card-lg" />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="space-y-4">
          {lines.map(({ item, product, lineSum }) => (
            <li
              key={item.productId}
              className="flex items-center gap-4 rounded-card-lg border border-gray-100 bg-gray-50/50 p-4"
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium text-gray-900">{product?.name ?? item.productId}</p>
                <p className="text-sm text-gray-500">
                  {product?.price.toLocaleString('ru-RU')} ₽/{product?.unit === 'kg' ? 'кг' : 'шт'} × {item.quantity} ={' '}
                  {lineSum.toLocaleString('ru-RU')} ₽
                </p>
              </div>
              <div className="flex items-center gap-2">
                <QuantityControl
                  value={item.quantity}
                  min={1}
                  max={product?.stock ?? 999}
                  onChange={(v) => (v === 0 ? remove(item.productId) : update(item.productId, v))}
                  onRemove={() => remove(item.productId)}
                  size="sm"
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Sticky summary */}
      <div className="fixed bottom-20 left-4 right-4 mx-auto max-w-lg rounded-2xl border border-gray-100 bg-white p-4 shadow-card safe-bottom">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Товаров: {totalCount}</p>
            <p className="text-lg font-bold text-gray-900">
              {totalSum.toLocaleString('ru-RU')} ₽
            </p>
          </div>
          <Link
            to="/client/checkout"
            className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-6 text-lg font-medium text-white"
          >
            Оформить заявку
          </Link>
        </div>
      </div>

      {/* Confirm clear dialog */}
      {confirmClearOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setConfirmClearOpen(false)} aria-hidden />
          <div className="fixed left-1/2 top-1/2 z-50 w-[min(320px,90vw)] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 shadow-xl">
            <p className="mb-4 text-center font-medium text-gray-900">Очистить корзину?</p>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setConfirmClearOpen(false)}>
                Отмена
              </Button>
              <Button className="flex-1 bg-red-600 hover:bg-red-700" onClick={() => { clear(); setConfirmClearOpen(false); }}>
                Очистить
              </Button>
            </div>
          </div>
        </>
      )}
      </div>
    </div>
  );
}
