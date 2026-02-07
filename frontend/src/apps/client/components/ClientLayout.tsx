import { Outlet } from 'react-router-dom';
import { Link, useLocation } from 'react-router-dom';
import { useCartStore } from '@/shared/store/cart';
import { Toaster } from '@/shared/components/toast';
import { ShoppingCart, List } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

const nav = [
  { to: '/client', label: 'Каталог', icon: List },
  { to: '/client/cart', label: 'Корзина', icon: ShoppingCart },
];

export function ClientLayout() {
  const location = useLocation();
  const totalCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));

  return (
    <div className="min-h-screen bg-white pb-20">
      <Outlet />
      <Toaster />

      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-100 bg-white/95 shadow-card safe-bottom backdrop-blur">
        <div className="mx-auto flex max-w-lg items-center justify-around px-2 py-2">
          {nav.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={cn(
                'flex flex-col items-center gap-0.5 rounded-xl px-4 py-2 text-sm font-medium transition-colors',
                (to === '/client' && (location.pathname === '/client' || location.pathname === '/client/catalog')) ||
                (to === '/client/cart' && location.pathname.startsWith('/client/cart'))
                  ? 'text-primary'
                  : 'text-gray-500 hover:text-gray-700'
              )}
            >
              <span className="relative">
                <Icon className="h-6 w-6" />
                {to === '/client/cart' && totalCount > 0 && (
                  <span className="absolute -right-2 -top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                    {totalCount > 99 ? '99+' : totalCount}
                  </span>
                )}
              </span>
              <span>{label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
