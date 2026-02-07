import { useState } from 'react';
import { CatalogHeader } from '@/shared/components/CatalogHeader';
import { MenuSheet } from '@/shared/components/MenuSheet';

export function Payment() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="min-h-screen bg-white">
      <CatalogHeader onMenuClick={() => setMenuOpen(true)} />
      <MenuSheet open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main className="mx-auto max-w-2xl px-4 py-6 pb-24">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">Условия оплаты</h1>
        <div className="prose prose-gray max-w-none space-y-4 text-gray-600">
          <p>Принимаем различные способы оплаты для вашего удобства.</p>
          <section>
            <h2 className="mb-2 text-lg font-semibold text-gray-900">Оплата</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>Банковские карты (Visa, Mastercard, МИР)</li>
              <li>Оплата при получении (наличными или картой)</li>
              <li>По счёту для юридических лиц</li>
            </ul>
          </section>
          <section>
            <h2 className="mb-2 text-lg font-semibold text-gray-900">Гарантии</h2>
            <p>Все продукты доставляются в надлежащем состоянии. При обнаружении брака — замена или возврат.</p>
          </section>
        </div>
      </main>
    </div>
  );
}
