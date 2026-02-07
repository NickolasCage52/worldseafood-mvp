import { ProductCard } from '@/shared/components/ProductCard';
import { categories } from '@/shared/mock/categories';
import { SECTION_ORDER } from '@/shared/mock/categories';
import type { Product } from '@/shared/mock/products';

interface CategorySectionListProps {
  products: Product[];
  onOpenModal: (product: Product) => void;
}

function groupByCategory(products: Product[]): Map<string, Product[]> {
  const map = new Map<string, Product[]>();
  for (const p of products) {
    const list = map.get(p.categoryId) ?? [];
    list.push(p);
    map.set(p.categoryId, list);
  }
  return map;
}

const categoryByName = new Map(categories.map((c) => [c.id, c.name]));

export function CategorySectionList({ products, onOpenModal }: CategorySectionListProps) {
  const byCategory = groupByCategory(products);

  const sections = SECTION_ORDER.filter((id) => {
    const list = byCategory.get(id);
    return list && list.length > 0;
  });

  return (
    <div className="space-y-10">
      {sections.map((categoryId) => {
        const items = byCategory.get(categoryId) ?? [];
        const title = categoryByName.get(categoryId) ?? categoryId;
        return (
          <section key={categoryId} id={`cat-${categoryId}`} className="scroll-mt-24">
            <h2 className="mb-4 text-lg font-bold text-gray-900 md:text-xl">{title}</h2>
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {items.map((p) => (
                <li key={p.id} className="h-full">
                  <ProductCard product={p} onOpenModal={onOpenModal} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
