import { Link } from 'react-router-dom';
import { useCartStore } from '@/shared/store/cart';
import { Menu, ShoppingCart } from 'lucide-react';

interface CatalogHeaderProps {
  onMenuClick?: () => void;
}

export function CatalogHeader({ onMenuClick }: CatalogHeaderProps) {
  const totalCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-100 bg-white px-4 py-3 shadow-sm">
      <button
        type="button"
        onClick={onMenuClick ?? (() => {})}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100"
        aria-label="Меню"
      >
        <Menu className="h-6 w-6" />
      </button>

      <h1 className="text-lg font-bold text-gray-900">WorldSeaFood</h1>

      <Link
        to="/client/cart"
        className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100"
        aria-label="Корзина"
      >
        <ShoppingCart className="h-6 w-6" />
        {totalCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-primary px-1.5 text-xs font-bold text-white">
            {totalCount > 99 ? '99+' : totalCount}
          </span>
        )}
      </Link>
    </header>
  );
}
