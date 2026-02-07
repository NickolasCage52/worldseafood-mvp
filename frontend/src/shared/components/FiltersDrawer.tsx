import { useState } from 'react';
import { Button } from '@/shared/ui/button';
import { SlidersHorizontal, X } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import type { ProductType } from '@/shared/mock/products';
import { categories } from '@/shared/mock/categories';

export interface CatalogFilters {
  categoryId: string;
  type: ProductType | '';
  inStock: boolean;
  sort: 'name' | 'price';
  order: 'asc' | 'desc';
}

const defaultFilters: CatalogFilters = {
  categoryId: '',
  type: '',
  inStock: false,
  sort: 'name',
  order: 'asc',
};

interface FiltersDrawerProps {
  filters: CatalogFilters;
  onChange: (f: CatalogFilters) => void;
  className?: string;
}

const typeLabels: Record<ProductType, string> = {
  live: 'Живая',
  frozen: 'Замороженная',
  chilled: 'Охлаждённая',
};

export function FiltersDrawer({ filters, onChange, className }: FiltersDrawerProps) {
  const [open, setOpen] = useState(false);

  const hasActive =
    filters.categoryId ||
    filters.type ||
    filters.inStock ||
    filters.sort !== defaultFilters.sort ||
    filters.order !== defaultFilters.order;

  const reset = () => {
    onChange(defaultFilters);
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className={cn('gap-2', className)}
        onClick={() => setOpen(true)}
      >
        <SlidersHorizontal className="h-4 w-4" />
        Фильтры
        {hasActive && (
          <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-white">
            !
          </span>
        )}
      </Button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <div className="fixed inset-y-0 right-0 z-50 w-full max-w-sm overflow-y-auto bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white p-4">
              <h2 className="text-lg font-semibold">Фильтры</h2>
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Закрыть">
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="p-4 space-y-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Категория</label>
                <select
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-base"
                  value={filters.categoryId}
                  onChange={(e) => onChange({ ...filters, categoryId: e.target.value })}
                >
                  <option value="">Все</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Тип</label>
                <select
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-base"
                  value={filters.type}
                  onChange={(e) => onChange({ ...filters, type: e.target.value as ProductType | '' })}
                >
                  <option value="">Все</option>
                  {(Object.entries(typeLabels) as [ProductType, string][]).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={filters.inStock}
                  onChange={(e) => onChange({ ...filters, inStock: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="text-sm font-medium">Только в наличии</span>
              </label>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Сортировка</label>
                <div className="flex gap-2">
                  <select
                    className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-base"
                    value={filters.sort}
                    onChange={(e) =>
                      onChange({ ...filters, sort: e.target.value as 'name' | 'price' })
                    }
                  >
                    <option value="name">По названию</option>
                    <option value="price">По цене</option>
                  </select>
                  <select
                    className="w-24 rounded-xl border border-gray-200 px-3 py-2.5 text-base"
                    value={filters.order}
                    onChange={(e) =>
                      onChange({ ...filters, order: e.target.value as 'asc' | 'desc' })
                    }
                  >
                    <option value="asc">↑</option>
                    <option value="desc">↓</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2 pt-4">
                <Button variant="secondary" className="flex-1" onClick={reset}>
                  Сбросить
                </Button>
                <Button className="flex-1" onClick={() => setOpen(false)}>
                  Применить
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
