import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MenuSheet } from '@/shared/components/MenuSheet';
import { ScrollToTop } from '@/shared/components/ScrollToTop';
import { CategorySectionList } from '@/shared/components/CategorySectionList';
import { CategoryPills } from '@/shared/components/CategoryPills';
import { CatalogHeader } from '@/shared/components/CatalogHeader';
import { ProductModal } from '@/shared/components/ProductModal';
import { Skeleton } from '@/shared/ui/skeleton';
import { fetchProducts, type Product } from '@/shared/mock/products';

export function Catalog() {
  const [searchParams] = useSearchParams();
  const categoryFromUrl = searchParams.get('category') ?? '';
  const [category, setCategory] = useState(categoryFromUrl);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalProduct, setModalProduct] = useState<Product | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setCategory(categoryFromUrl);
  }, [categoryFromUrl]);

  useEffect(() => {
    setLoading(true);
    fetchProducts({ sort: 'name', order: 'asc' })
      .then((res) => setProducts(res.items))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (categoryFromUrl && !loading && products.length > 0) {
      const el = document.getElementById(`cat-${categoryFromUrl}`);
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [categoryFromUrl, loading, products.length]);

  const handleCategoryChange = (id: string) => {
    setCategory(id);
  };

  const handleOpenModal = (product: Product) => {
    setModalProduct(product);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-white">
      <CatalogHeader onMenuClick={() => setMenuOpen(true)} />
      <MenuSheet open={menuOpen} onClose={() => setMenuOpen(false)} />

      <div className="sticky top-[52px] z-10 border-b border-gray-100 bg-white px-4 py-3 md:top-[52px]">
        <CategoryPills activeId={category} onSelect={handleCategoryChange} />
      </div>

      <main className="mx-auto max-w-7xl px-4 py-4 pb-24 md:px-6">
        {loading ? (
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <li key={i}>
                <Skeleton className="aspect-square w-full rounded-card-lg" />
                <Skeleton className="mt-2 h-5 w-3/4" />
                <Skeleton className="mt-1 h-4 w-1/2" />
                <Skeleton className="mt-2 h-9 w-full" />
              </li>
            ))}
          </ul>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 py-16 text-center">
            <p className="text-gray-500">Ничего не найдено</p>
            <p className="mt-1 text-sm text-gray-400">Попробуйте другую категорию</p>
          </div>
        ) : (
          <CategorySectionList products={products} onOpenModal={handleOpenModal} />
        )}
      </main>

      <ProductModal
        product={modalProduct}
        open={modalOpen}
        onClose={handleCloseModal}
      />
      <ScrollToTop />
    </div>
  );
}
