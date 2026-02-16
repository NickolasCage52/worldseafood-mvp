export interface CatalogCategory {
  id: string;
  name: string;
}

export interface CatalogProduct {
  id: string;
  name: string;
  categoryId: string;
  unit: 'kg' | 'pcs';
  retailPriceRub?: number;
  description?: string;
  availability?: string;
}

export interface CatalogData {
  categories: CatalogCategory[];
  products: CatalogProduct[];
}
