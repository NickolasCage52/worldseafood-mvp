import { Link } from 'react-router-dom';
import { CategoryCard } from '@/shared/components/CategoryCard';
import { categories } from '@/shared/mock/categories';
import { Fish } from 'lucide-react';

export function Home() {
  return (
    <div className="mx-auto max-w-lg px-4 pt-6 pb-8">
      <section className="mb-10 text-center">
        <div className="mb-4 flex justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary-100 text-primary">
            <Fish className="h-10 w-10" />
          </div>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          World SeaFood
        </h1>
        <p className="mt-2 text-gray-600">
          Оптовые поставки морепродуктов для ресторанов и магазинов
        </p>
        <Link
          to="/client/catalog"
          className="mt-6 inline-flex h-12 items-center justify-center rounded-xl bg-primary px-6 text-lg font-medium text-white shadow-card hover:bg-primary/90"
        >
          Перейти в каталог
        </Link>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Категории</h2>
        <ul className="space-y-3">
          {categories.filter((c) => c.id && c.productCount > 0).map((cat) => (
            <li key={cat.id}>
              <CategoryCard category={cat} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
