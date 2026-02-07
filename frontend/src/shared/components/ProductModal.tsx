import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AddToCartBlock } from '@/shared/components/QuantityControl';
import { useCartStore } from '@/shared/store/cart';
import { useToastAddToCart } from '@/shared/components/toast';
import { X } from 'lucide-react';
import { ProductCardPlaceholder } from './ProductCardPlaceholder';
import { ProductPriceDisplay } from './ProductPriceDisplay';
import type { Product } from '@/shared/mock/products';
import { cn } from '@/shared/lib/cn';

interface ProductModalProps {
  product: Product | null;
  open: boolean;
  onClose: () => void;
}

export function ProductModal({ product, open, onClose }: ProductModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const toastAddToCart = useToastAddToCart();
  const { items, add, update, remove } = useCartStore();
  const cartItem = items.find((i) => i.productId === product?.id);
  const qty = cartItem?.quantity ?? 0;

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) onClose();
  };

  const handleAdd = (qtyToAdd = 1) => {
    if (!product) return;
    add(product.id, qtyToAdd);
    toastAddToCart();
  };
  const handleUpdate = (v: number) => product && update(product.id, v);
  const handleRemove = () => product && remove(product.id);

  if (!product) return null;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            ref={overlayRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50"
            onClick={handleOverlayClick}
            aria-hidden
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 z-50 flex max-h-[90vh] flex-col rounded-t-3xl bg-white shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
          >
            <div className="flex shrink-0 items-center justify-end bg-white p-4">
              <button
                type="button"
                onClick={onClose}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
                aria-label="Закрыть"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4">
              <h2 id="product-modal-title" className="mb-1 text-xl font-bold text-gray-900">
                {product.name}
              </h2>
              <p className="mb-2 text-sm text-gray-500">
                {product.country}
                {product.sizeLabel ? ` • ${product.sizeLabel}` : ''}
                {product.weight ? ` • ${product.weight}` : ''}
              </p>
              <div className="mb-3 flex flex-wrap gap-1">
                {product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600"
                  >
                    {tag}
                  </span>
                ))}
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-xs font-medium',
                    product.availability === 'in_stock' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                  )}
                >
                  {product.availability === 'in_stock' ? 'В наличии' : 'Под заказ'}
                </span>
              </div>
              <ProductPriceDisplay product={product} className="mb-4" />

              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="mb-4 w-full rounded-2xl object-cover shadow-card"
                  style={{ aspectRatio: '1/1', maxHeight: 320 }}
                />
              ) : (
                <div className="mb-4 overflow-hidden rounded-2xl">
                  <ProductCardPlaceholder categoryId={product.categoryId} />
                </div>
              )}

              {product.description && (
                <p className="mb-6 text-gray-600">{product.description}</p>
              )}

              <div className="h-4 shrink-0" aria-hidden />
            </div>

            <div className="shrink-0 border-t border-gray-100 bg-white p-4">
                <AddToCartBlock
                  productId={product.id}
                  unit={product.unit === 'kg' ? 'кг' : 'шт'}
                  price={product.price}
                  stock={product.stock || 999}
                  quantity={qty}
                  onAdd={handleAdd}
                  onUpdate={handleUpdate}
                  onRemove={handleRemove}
                  size="lg"
                />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
