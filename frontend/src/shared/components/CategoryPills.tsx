import { useEffect } from 'react';
import { categories } from '@/shared/mock/categories';
import { SECTION_ORDER } from '@/shared/mock/categories';
import { cn } from '@/shared/lib/cn';

interface CategoryPillsProps {
  activeId: string;
  onSelect: (id: string) => void;
  className?: string;
}

const PILL_CATEGORIES = [
  { id: '', name: 'Все' },
  ...SECTION_ORDER.map((id) => {
    const cat = categories.find((c) => c.id === id);
    return { id, name: cat?.name ?? id };
  }),
];

export function CategoryPills({ activeId, onSelect, className }: CategoryPillsProps) {
  useEffect(() => {
    const sections = SECTION_ORDER.map((id) => document.getElementById(`cat-${id}`)).filter(Boolean);
    if (sections.length === 0) return;

    const intersecting = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = e.target.id.replace('cat-', '');
          if (e.isIntersecting) intersecting.add(id);
          else intersecting.delete(id);
        }
        const first = SECTION_ORDER.find((id) => intersecting.has(id));
        if (first !== undefined) onSelect(first);
      },
      { root: null, rootMargin: '-20% 0px -70% 0px', threshold: 0 }
    );
    sections.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [onSelect]);

  const handleClick = (id: string) => {
    onSelect(id);
    if (id === '') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const el = document.getElementById(`cat-${id}`);
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div
      className={cn('flex gap-2 overflow-x-auto pb-1 scrollbar-hide', className)}
      style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
    >
      {PILL_CATEGORIES.map((cat) => {
        const isActive = (activeId === '' && cat.id === '') || activeId === cat.id;
        return (
          <button
            key={cat.id || 'all'}
            type="button"
            onClick={() => handleClick(cat.id)}
            className={cn(
              'shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors',
              isActive
                ? 'bg-primary text-white shadow-sm'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            )}
          >
            {cat.name}
          </button>
        );
      })}
    </div>
  );
}
