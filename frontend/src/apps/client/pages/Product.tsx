import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/shared/ui/button';
import { QuantityStepper } from '@/shared/components/QuantityStepper';
import { Skeleton } from '@/shared/ui/skeleton';
import { fetchProductById, type Product } from '@/shared/mock/products';
import { useCartStore } from '@/shared/store/cart';
import { useToast } from '@/shared/components/toast';
import { ShoppingCart, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Product() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const { items, add, update, remove } = useCartStore();
  const cartItem = items.find((i) => i.productId === id);
  const qty = cartItem?.quantity ?? 0;

  useEffect(() => {
    if (!id) return;
    fetchProductById(id).then(setProduct).finally(() => setLoading(false));
  }, [id]);

  const handleAdd = (quantity: number) => {
    if (!product) return;
    if (quantity === 0) remove(product.id);
    else if (qty === 0) add(product.id, quantity);
    else update(product.id, quantity);
    toast(qty === 0 ? 'Добавлено в корзину' : 'Количество обновлено', 'success');
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-lg px-4 pt-6 pb-8">
        <Skeleton className="mb-4 h-8 w-24" />
        <Skeleton className="h-56 w-full rounded-card-lg" />
        <Skeleton className="mt-4 h-8 w-full" />
        <Skeleton className="mt-2 h-4 w-2/3" />
        <Skeleton className="mt-6 h-12 w-full" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-lg px-4 pt-6 pb-8 text-center">
        <p className="text-gray-500">Товар не найден</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/client/catalog')}>
          В каталог
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 pt-6 pb-8">
      <Link
        to="/client/catalog"
        className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Каталог
      </Link>

      {product.image ? (
        <img
          src={product.image}
          alt={product.name}
          className="mb-4 w-full rounded-card-lg object-cover shadow-card"
        />
      ) : (
        <div className="mb-4 flex h-56 w-full items-center justify-center rounded-card-lg bg-primary-50 text-primary/40">
          <ShoppingCart className="h-24 w-24" />
        </div>
      )}

      <h1 className="text-xl font-bold text-gray-900">{product.name}</h1>
      {product.code && (
        <p className="mt-1 text-sm text-gray-500">Код: {product.code}</p>
      )}
      <p className="mt-2 text-lg font-semibold text-primary">
        {product.price.toLocaleString('ru-RU')} ₽ / {product.unit}
      </p>
      {product.stock > 0 ? (
        <p className="mt-1 text-sm text-green-600">В наличии: {product.stock}</p>
      ) : (
        <p className="mt-1 text-sm text-amber-600">Нет в наличии</p>
      )}

      <div className="mt-8">
        <p className="mb-2 text-sm font-medium text-gray-700">Количество</p>
        <QuantityStepper
          value={qty || 1}
          max={product.stock || 999}
          onChange={(v) => handleAdd(v)}
          size="lg"
        />
      </div>

      <Button
        size="lg"
        className="mt-6 w-full"
        disabled={product.stock === 0}
        onClick={() => {
          add(product.id, qty || 1);
          toast('Добавлено в корзину', 'success');
          navigate('/client/cart');
        }}
      >
        В корзину{qty > 0 ? ` · ${qty}` : ''}
      </Button>
    </div>
  );
}
