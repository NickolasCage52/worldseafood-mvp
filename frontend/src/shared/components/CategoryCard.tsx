import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/shared/ui/card';
import { ChevronRight } from 'lucide-react';
import type { Category } from '@/shared/mock/categories';
import { cn } from '@/shared/lib/cn';

interface CategoryCardProps {
  category: Category;
  className?: string;
}

export function CategoryCard({ category, className }: CategoryCardProps) {
  return (
    <Link to={`/client/catalog?category=${category.id}`} className={cn('block', className)}>
      <Card className="transition-shadow hover:shadow-card-hover">
        <CardContent className="flex items-center gap-4 p-4">
          {category.image ? (
            <img
              src={category.image}
              alt={category.name}
              className="h-14 w-14 shrink-0 rounded-xl object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary">
              <span className="text-xl font-bold">{category.name.charAt(0)}</span>
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-gray-900">{category.name}</p>
            <p className="text-sm text-gray-500">{category.productCount} товаров</p>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-gray-400" />
        </CardContent>
      </Card>
    </Link>
  );
}
