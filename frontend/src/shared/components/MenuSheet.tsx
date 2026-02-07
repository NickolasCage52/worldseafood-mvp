import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, List, ShoppingCart, Truck, CreditCard } from 'lucide-react';

interface MenuSheetProps {
  open: boolean;
  onClose: () => void;
}

const menuItems = [
  { to: '/client/catalog', label: 'Каталог', icon: List },
  { to: '/client/cart', label: 'Корзина', icon: ShoppingCart },
  { to: '/client/delivery', label: 'Контакты / Доставка', icon: Truck },
  { to: '/client/payment', label: 'Условия оплаты', icon: CreditCard },
];

export function MenuSheet({ open, onClose }: MenuSheetProps) {
  const location = useLocation();

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const handleLinkClick = () => onClose();

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 md:bg-black/30"
            onClick={onClose}
            aria-hidden
          />
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-y-0 left-0 z-50 w-[min(320px,85vw)] max-w-sm overflow-y-auto bg-white shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Меню"
          >
            <div className="flex items-center justify-between border-b border-gray-100 p-4">
              <h2 className="text-lg font-bold text-gray-900">WorldSeaFood</h2>
              <button
                type="button"
                onClick={onClose}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
                aria-label="Закрыть"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="p-4">
              <ul className="space-y-1">
                {menuItems.map(({ to, label, icon: Icon }) => {
                  const isActive =
                    (to === '/client/catalog' && (location.pathname === '/client' || location.pathname === '/client/catalog')) ||
                    (to !== '/client/catalog' && location.pathname.startsWith(to));
                  return (
                    <li key={to}>
                      <Link
                        to={to}
                        onClick={handleLinkClick}
                        className={`flex items-center gap-3 rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                          isActive ? 'bg-primary/10 text-primary' : 'text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <Icon className="h-5 w-5 shrink-0" />
                        {label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
