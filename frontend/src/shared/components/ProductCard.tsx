import { Card, CardContent } from '@/shared/ui/card';
import { AddToCartBlock } from './QuantityControl';
import { ProductCardPlaceholder } from './ProductCardPlaceholder';
import { ProductPriceDisplay } from './ProductPriceDisplay';
import { useCartStore } from '@/shared/store/cart';
import { useToastAddToCart } from '@/shared/components/toast';
import type { Product } from '@/shared/mock/products';
import { cn } from '@/shared/lib/cn';

interface ProductCardProps {
  product: Product;
  onOpenModal: (product: Product) => void;
  variant?: 'grid' | 'compact';
  className?: string;
}

export function ProductCard({ product, onOpenModal, variant = 'grid', className }: ProductCardProps) {
  const toastAddToCart = useToastAddToCart();
  const { items, add, update, remove } = useCartStore();
  const cartItem = items.find((i) => i.productId === product.id);
  const qty = cartItem?.quantity ?? 0;

  const handleAdd = () => {
    add(product.id, 1);
    toastAddToCart();
  };

  const handleUpdate = (v: number) => update(product.id, v);
  const handleRemove = () => remove(product.id);

  const unitLabel = product.unit === 'kg' ? 'кг' : 'шт';
  const availabilityLabel = product.availability === 'in_stock' ? 'В наличии' : 'Под заказ';

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={() => onOpenModal(product)}
        className={cn('block w-full text-left', className)}
      >
        <Card className="transition-shadow hover:shadow-card-hover">
          <CardContent className="flex gap-3 p-3">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg">
              <ProductCardPlaceholder categoryId={product.categoryId} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-gray-900">{product.name}</p>
              <ProductPriceDisplay product={product} compact className="text-sm text-gray-500" />
            </div>
          </CardContent>
        </Card>
      </button>
    );
  }

  return (
    <Card className={cn('flex h-full flex-col overflow-hidden transition-shadow hover:shadow-card-hover md:hover:shadow-lg md:transition-all', className)}>
      <button
        type="button"
        onClick={() => onOpenModal(product)}
        className="flex min-w-0 flex-1 flex-col text-left"
      >
        <div className="aspect-square w-full shrink-0 overflow-hidden rounded-t-card">
          <ProductCardPlaceholder categoryId={product.categoryId} />
        </div>
        <CardContent className="flex min-h-0 flex-1 flex-col p-3">
          <h3 className="line-clamp-2 font-semibold text-gray-900">{product.name}</h3>
          <p className="mt-0.5 line-clamp-1 text-xs text-gray-500">
            {product.country}
            {product.sizeLabel ? ` • ${product.sizeLabel}` : ''}
          </p>
          <div className="mt-2 flex flex-wrap gap-1 overflow-hidden">
            {product.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600"
              >
                {tag}
              </span>
            ))}
          </div>
          <div className="mt-auto space-y-1 pt-2">
            <ProductPriceDisplay product={product} compact className="text-sm" />
            <span
              className={cn(
                'text-xs font-medium',
                product.availability === 'in_stock' ? 'text-green-600' : 'text-amber-600'
              )}
            >
              {availabilityLabel}
            </span>
          </div>
        </CardContent>
      </button>
      <div className="shrink-0 border-t border-gray-100 px-3 pb-3 pt-2">
        <AddToCartBlock
          productId={product.id}
          unit={unitLabel}
          price={product.price}
          stock={product.stock || 999}
          quantity={qty}
          onAdd={handleAdd}
          onUpdate={handleUpdate}
          onRemove={handleRemove}
          size="sm"
        />
      </div>
    </Card>
  );
}
