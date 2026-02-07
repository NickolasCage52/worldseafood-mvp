import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { useCartStore } from '@/shared/store/cart';
import { useOrdersStore } from '@/shared/store/orders';

export function Checkout() {
  const navigate = useNavigate();
  const { items, clear } = useCartStore();
  const totalCount = items.reduce((s, i) => s + i.quantity, 0);
  const setLastPlacedOrder = useOrdersStore((s) => s.setLastPlacedOrder);

  const [workingHours, setWorkingHours] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('');
  const [howToArrive, setHowToArrive] = useState('');
  const [notes, setNotes] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    // Mock: generate order number WS-XXXX
    const number = 'WS-' + String(Math.floor(1000 + Math.random() * 9000));
    setTimeout(() => {
      setLastPlacedOrder({
        id: 'mock-' + Date.now(),
        number,
        createdAt: new Date().toISOString(),
      });
      clear();
      setSubmitting(false);
      navigate('/client/success');
    }, 800);
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 pt-6 pb-8 text-center">
        <p className="text-gray-500">Корзина пуста</p>
        <Link
          to="/client/catalog"
          className="mt-4 inline-flex h-11 items-center justify-center rounded-xl border-2 border-primary px-5 font-medium text-primary"
        >
          В каталог
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 pt-6 pb-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Оформление заявки</h1>
      <p className="mb-6 text-gray-600">
        В корзине {totalCount} {totalCount === 1 ? 'позиция' : 'позиций'}. Заполните данные для ресторана.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-2xl border border-gray-100 bg-gray-50/50 p-4">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Логистика</h2>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Время работы
          </label>
          <Input
            placeholder="Например: 9:00–18:00"
            value={workingHours}
            onChange={(e) => setWorkingHours(e.target.value)}
            className="mb-4"
          />
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Время доставки
          </label>
          <Input
            placeholder="Например: до 14:00"
            value={deliveryTime}
            onChange={(e) => setDeliveryTime(e.target.value)}
            className="mb-4"
          />
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Как заехать
          </label>
          <Input
            placeholder="Ворота, парковка, подъезд"
            value={howToArrive}
            onChange={(e) => setHowToArrive(e.target.value)}
            className="mb-4"
          />
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Нюансы
          </label>
          <Input
            placeholder="Дополнительные пожелания"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </section>

        <section>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Комментарий к заказу
          </label>
          <textarea
            placeholder="Любая важная информация для менеджера"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-base placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-0"
          />
        </section>

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? 'Отправка заявки…' : 'Отправить заявку'}
        </Button>
      </form>
    </div>
  );
}
