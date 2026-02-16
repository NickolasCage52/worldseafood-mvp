import { Injectable, Inject } from '@nestjs/common';
import { CatalogData, CatalogCategory, CatalogProduct } from './catalog.types';
import { ICatalogProvider } from './catalog-provider.interface';
import { CATALOG_PROVIDER } from '../constants';

@Injectable()
export class CatalogService {
  private catalog: CatalogData | null = null;

  constructor(
    @Inject(CATALOG_PROVIDER) private readonly provider: ICatalogProvider,
  ) {}

  async load(): Promise<CatalogData> {
    if (this.catalog) return this.catalog;
    this.catalog = await this.provider.getCatalog();
    return this.catalog;
  }

  async getCategories(): Promise<CatalogCategory[]> {
    const data = await this.load();
    return data.categories;
  }

  async getProductsByCategory(categoryId: string): Promise<CatalogProduct[]> {
    const data = await this.load();
    return data.products.filter((p) => p.categoryId === categoryId);
  }

  async getProduct(productId: string): Promise<CatalogProduct | null> {
    const data = await this.load();
    return data.products.find((p) => p.id === productId) ?? null;
  }

  async getAllProducts(): Promise<CatalogProduct[]> {
    const data = await this.load();
    return data.products;
  }

  /**
   * Search products by name: normalize query (lowercase, trim, ё→е), then substring + token overlap.
   * Returns up to maxResults (default 5) best matches.
   */
  async searchProducts(query: string, maxResults = 5): Promise<CatalogProduct[]> {
    const data = await this.load();
    const normalized = query
      .toLowerCase()
      .trim()
      .replace(/ё/g, 'е');
    if (!normalized) return [];
    const tokens = normalized.split(/\s+/).filter(Boolean);
    const scored = data.products.map((p) => {
      const nameNorm = p.name.toLowerCase().replace(/ё/g, 'е');
      let score = 0;
      if (nameNorm.includes(normalized)) score += 100;
      for (const t of tokens) {
        if (nameNorm.includes(t)) score += 10;
      }
      const nameTokens = nameNorm.split(/\s+/);
      for (const t of tokens) {
        for (const nt of nameTokens) {
          if (nt === t) score += 5;
          else if (nt.startsWith(t) || t.startsWith(nt)) score += 2;
        }
      }
      return { product: p, score };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored
      .filter((s) => s.score > 0)
      .slice(0, maxResults)
      .map((s) => s.product);
  }
}

