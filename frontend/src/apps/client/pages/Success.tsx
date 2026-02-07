import { Link } from 'react-router-dom';
import { useOrdersStore } from '@/shared/store/orders';
import { CheckCircle } from 'lucide-react';

export function Success() {
  const lastPlacedOrder = useOrdersStore((s) => s.lastPlacedOrder);

  return (
    <div className="mx-auto max-w-lg px-4 pt-12 pb-8 text-center">
      <div className="mb-6 flex justify-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600">
          <CheckCircle className="h-12 w-12" />
        </div>
      </div>
      <h1 className="text-2xl font-bold text-gray-900">Заявка отправлена</h1>
      {lastPlacedOrder && (
        <p className="mt-2 text-xl font-semibold text-primary">
          № {lastPlacedOrder.number}
        </p>
      )}
      <p className="mt-4 text-gray-600">
        Менеджер свяжется с вами для подтверждения и уточнения деталей.
      </p>
      <div className="mt-10 flex flex-col gap-3">
        <Link
          to="/client/catalog"
          className="flex h-12 w-full items-center justify-center rounded-xl bg-primary font-medium text-white"
        >
          В каталог
        </Link>
        <Link
          to="/client"
          className="flex h-12 w-full items-center justify-center rounded-xl border-2 border-primary font-medium text-primary"
        >
          На главную
        </Link>
      </div>
    </div>
  );
}
