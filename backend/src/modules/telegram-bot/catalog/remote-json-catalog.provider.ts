import { CatalogData } from './catalog.types';
import { ICatalogProvider } from './catalog-provider.interface';

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

export class RemoteJsonCatalogProvider implements ICatalogProvider {
  private url: string;
  private cache: { data: CatalogData; expires: number } | null = null;

  constructor(url: string) {
    this.url = url;
  }

  async getCatalog(): Promise<CatalogData> {
    const now = Date.now();
    if (this.cache && this.cache.expires > now) {
      return this.cache.data;
    }
    const res = await fetch(this.url);
    if (!res.ok) {
      throw new Error(`Catalog fetch failed: ${res.status} ${res.statusText}`);
    }
    const data = (await res.json()) as CatalogData;
    if (!data.categories || !Array.isArray(data.products)) {
      throw new Error('Invalid catalog JSON: expected categories and products arrays');
    }
    this.cache = { data, expires: now + CACHE_TTL_MS };
    return data;
  }
}
