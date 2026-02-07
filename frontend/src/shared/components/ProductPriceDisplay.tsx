import { getPricePer100g, type Product } from '@/shared/mock/products';

interface ProductPriceDisplayProps {
  product: Product;
  compact?: boolean;
  className?: string;
}

export function ProductPriceDisplay({ product, compact, className }: ProductPriceDisplayProps) {
  const unitLabel = product.unit === 'kg' ? 'кг' : 'шт';
  const pricePer100g = getPricePer100g(product);

  return (
    <div className={className}>
      <p className={compact ? 'text-sm font-medium text-gray-900' : 'font-medium text-gray-900'}>
        {!compact && 'Цена: '}
        {product.price.toLocaleString('ru-RU')} ₽ / {unitLabel}
      </p>
      {pricePer100g !== null && (
        <p className="text-xs text-gray-500">
          {pricePer100g.toLocaleString('ru-RU')} ₽ / 100 г
        </p>
      )}
    </div>
  );
}
