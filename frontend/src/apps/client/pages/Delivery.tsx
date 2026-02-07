import { useState } from 'react';
import { CatalogHeader } from '@/shared/components/CatalogHeader';
import { MenuSheet } from '@/shared/components/MenuSheet';

export function Delivery() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="min-h-screen bg-white">
      <CatalogHeader onMenuClick={() => setMenuOpen(true)} />
      <MenuSheet open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main className="mx-auto max-w-2xl px-4 py-6 pb-24">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">Контакты и доставка</h1>
        <div className="prose prose-gray max-w-none space-y-4 text-gray-600">
          <p>
            <strong>WorldSeaFood</strong> — премиальные морепродукты с доставкой по Москве и МО.
          </p>
          <section>
            <h2 className="mb-2 text-lg font-semibold text-gray-900">Контакты</h2>
            <p>Телефон: +7 (495) 123-45-67</p>
            <p>Email: info@worldseafood.ru</p>
          </section>
          <section>
            <h2 className="mb-2 text-lg font-semibold text-gray-900">Доставка</h2>
            <p>Доставка осуществляется в течение 1–2 дней при заказе до 18:00.</p>
            <p>Минимальная сумма заказа — 3 000 ₽. Стоимость доставки уточняется при оформлении.</p>
          </section>
        </div>
      </main>
    </div>
  );
}
